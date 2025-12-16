import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import {
  FileText,
  Upload,
  Save,
  CheckCircle,
  AlertCircle,
  Loader,
  X,
  Download,
  Check,
} from 'lucide-react';
import { toast } from '../../utils/toast';
import { openAIService } from '../../services/openai';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker - use local file (already configured in nginx)
if (typeof window !== 'undefined') {
  // Use local file which is properly served by nginx with correct MIME type
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

interface ResumeFile {
  id: string;
  fileName: string;
  fileType: string;
  fileData: string;
  fileSize: number;
  uploadedAt: string;
  extractedText: string;
  resumeRole: string;
}

export function ResumeUpload() {
  const { profile, updateProfile } = useAuth();
  const [resumes, setResumes] = useState<ResumeFile[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfile();
  }, [profile]);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const profileData = await apiClient.getProfile();
      setResumes(profileData.resumes || []);
      setSelectedResumeId(profileData.selectedResumeId || null);
      setJobDescription(profileData.jobDescription || '');
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      // Ensure worker is configured (use local file)
      if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      }

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        verbosity: 0,
      });
      
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => {
            if (typeof item === 'string') return item;
            return item.str || '';
          })
          .filter((text: string) => text.trim().length > 0)
          .join(' ');
        fullText += pageText + '\n\n';
      }

      return fullText.trim();
    } catch (error: any) {
      console.error('Error extracting PDF text:', error);
      if (error.message?.includes('Invalid PDF')) {
        throw new Error('Invalid PDF file. Please ensure the file is a valid PDF.');
      } else if (error.message?.includes('password')) {
        throw new Error('PDF is password-protected. Please remove the password and try again.');
      } else {
        throw new Error(`Failed to extract text from PDF: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.txt') && !file.name.endsWith('.pdf') && !file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
      toast.error('Please upload a PDF, DOC, DOCX, or TXT file');
      return;
    }

    setIsExtracting(true);
    try {
      // Convert file to base64
      const fileData = await fileToBase64(file);
      
      // Extract text for AI analysis (only for PDF and TXT)
      let extractedText = '';
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        try {
          extractedText = await extractTextFromPDF(file);
          if (!extractedText || extractedText.trim().length === 0) {
            toast.warning('No text found in PDF. The PDF might contain only images.');
          }
        } catch (error: any) {
          console.error('Error extracting text:', error);
          toast.warning('Could not extract text from PDF, but file was saved.');
        }
      } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        extractedText = await file.text();
      }

      // Extract role from text if available
      let resumeRole = '';
      if (extractedText.trim()) {
        try {
          resumeRole = await openAIService.extractRoleFromResume(extractedText);
        } catch (error) {
          console.error('Error extracting role:', error);
          resumeRole = 'General Professional';
        }
      }

      // Create new resume object
      const newResume: ResumeFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileData: fileData,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        extractedText: extractedText,
        resumeRole: resumeRole,
      };

      // Add to resumes list and auto-select if it's the first one
      const updatedResumes = [...resumes, newResume];
      setResumes(updatedResumes);
      
      // Auto-select if this is the first resume
      if (updatedResumes.length === 1) {
        setSelectedResumeId(newResume.id);
      }

      toast.success(`Resume "${file.name}" uploaded successfully${resumeRole ? ` (Role: ${resumeRole})` : ''}`);
    } catch (error: any) {
      console.error('Error uploading file:', error);
      toast.error(error.message || 'Failed to upload file');
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteResume = (resumeId: string) => {
    const updatedResumes = resumes.filter(r => r.id !== resumeId);
    setResumes(updatedResumes);
    
    // If deleted resume was selected, select first one or clear selection
    if (selectedResumeId === resumeId) {
      setSelectedResumeId(updatedResumes.length > 0 ? updatedResumes[0].id : null);
    }
    
    toast.success('Resume deleted');
  };

  const handleSelectResume = (resumeId: string) => {
    setSelectedResumeId(resumeId);
    toast.success('Resume selected');
  };

  const handleDownloadResume = (resume: ResumeFile) => {
    try {
      // Reconstruct data URL
      const dataUrl = `data:${resume.fileType};base64,${resume.fileData}`;
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = resume.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Resume downloaded');
    } catch (error) {
      console.error('Error downloading resume:', error);
      toast.error('Failed to download resume');
    }
  };

  const handleSave = async () => {
    if (resumes.length === 0) {
      toast.error('Please upload at least one resume before saving');
      return;
    }

    if (!selectedResumeId) {
      toast.error('Please select a resume to use');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        resumes: resumes,
        selectedResumeId: selectedResumeId,
        jobDescription: jobDescription,
      } as any);
      toast.success('Resume and job description saved successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('text')) return '📃';
    return '📎';
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  const selectedResume = resumes.find(r => r.id === selectedResumeId);

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Resume & Job Description</h2>
              <p className="text-slate-600">Upload multiple resumes and select which one to use for interviews</p>
            </div>
          </div>
        </div>

        {/* Resumes Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Resumes</h3>
              <p className="text-sm text-slate-600">Upload multiple resumes and select which one to use</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isExtracting}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExtracting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Resume
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Resume List */}
          {resumes.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
              <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-600 mb-1">No resumes uploaded yet</p>
              <p className="text-sm text-slate-500">Click "Upload Resume" to add your first resume</p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedResumeId === resume.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-2xl mt-1">{getFileIcon(resume.fileType)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-900 truncate">{resume.fileName}</h4>
                          {selectedResumeId === resume.id && (
                            <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-600">
                          <span>{formatFileSize(resume.fileSize)}</span>
                          <span>•</span>
                          <span>{new Date(resume.uploadedAt).toLocaleDateString()}</span>
                          {resume.resumeRole && (
                            <>
                              <span>•</span>
                              <span className="text-blue-600 font-medium">Role: {resume.resumeRole}</span>
                            </>
                          )}
                        </div>
                        {/* {resume.extractedText && (
                          <p className="text-xs text-slate-500 mt-1">
                            Text extracted ({resume.extractedText.length} characters)
                          </p>
                        )} */}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {selectedResumeId !== resume.id && (
                        <button
                          onClick={() => handleSelectResume(resume.id)}
                          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Select
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadResume(resume)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteResume(resume.id)}
                        className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedResume && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-green-800">
                <CheckCircle className="w-4 h-4" />
                <span>
                  <strong>{selectedResume.fileName}</strong> will be used for interview analysis
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Job Description Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-1">Job Description</h3>
            <p className="text-sm text-slate-600">The job description will be used to analyze how well your answers match the role requirements</p>
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here. Include job requirements, responsibilities, and qualifications..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y min-h-[200px] font-mono text-sm"
            rows={10}
          />
          {jobDescription && (
            <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span>Job description loaded ({jobDescription.length} characters)</span>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">How it works:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Upload multiple resumes and select which one to use for each interview</li>
                <li>Your selected resume and job description are used to provide relevancy analysis during interviews</li>
                <li>When you press Space during a live transcription, AI suggestions will include how well your answers align with your resume and the job requirements</li>
                <li>Files are stored securely and only used to enhance your interview experience</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving || resumes.length === 0 || !selectedResumeId}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
