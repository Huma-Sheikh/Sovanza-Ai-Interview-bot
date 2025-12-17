import { useState, useRef } from 'react';
import { Upload, ArrowLeft, ChevronRight } from 'lucide-react';
import { InterviewProcess } from './InterviewProcess';

interface ApplicationFormProps {
  opportunityId: string;
  opportunityTitle: string;
  onBack: () => void;
  onNext?: () => void;
}

export function ApplicationForm({ opportunityTitle, onBack, onNext }: ApplicationFormProps) {
  const [currentStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showInterviewProcess, setShowInterviewProcess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalSteps = 2;
  const completedSteps = currentStep > 1 ? 1 : 0;
  const progress = (completedSteps / totalSteps) * 100;

  const handleFileSelect = (file: File) => {
    // Check file size first
    if (file.size > 3 * 1024 * 1024) {
      alert('Please upload a PDF file up to 3MB');
      return;
    }
    
    // Check if it's a PDF by MIME type or file extension
    const isPDF = file.type === 'application/pdf' || 
                  file.name.toLowerCase().endsWith('.pdf');
    
    if (isPDF) {
      setUploadedFile(file);
    } else {
      alert('Please upload a PDF file up to 3MB');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleNext = () => {
    if (uploadedFile) {
      setShowInterviewProcess(true);
    }
  };

  const handleBackFromInterview = () => {
    setShowInterviewProcess(false);
  };

  const handleStartInterview = () => {
    if (onNext) {
      onNext();
    }
    // Here you would typically navigate to the actual interview session
  };

  // Show Interview Process view if user clicked Next
  if (showInterviewProcess) {
    return (
      <InterviewProcess
        opportunityTitle={opportunityTitle}
        onBack={handleBackFromInterview}
        onStartInterview={handleStartInterview}
      />
    );
  }

  return (
    <div className="flex flex-col h-full w-full p-3 md:p-6">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 md:mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors text-sm md:text-base"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go back</span>
          <span className="hidden md:inline text-gray-400">Senior/Staff Code Review Experts Application</span>
        </button>
        <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm">
          <button className="text-gray-600 hover:text-gray-900 transition-colors">View listing</button>
          <button className="text-gray-600 hover:text-gray-900 transition-colors">FAQ</button>
          <button className="text-gray-600 hover:text-gray-900 transition-colors">Contact support</button>
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="flex flex-col lg:flex-row gap-4 md:gap-6 flex-1 min-h-0">
        {/* Left Sidebar */}
        <div className="w-full lg:w-[400px] flex-shrink-0 flex flex-col border border-[#87CEEB] rounded-2xl bg-white p-4 md:p-6">
          {/* Job Title */}
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">{opportunityTitle}</h1>

          {/* Progress Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">
                {completedSteps} of {totalSteps} steps done
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-[#87CEEB] h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Application Steps */}
          <div>
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
              APPLICATION STEPS
            </h2>
            <div className="space-y-3">
              {/* Step 1 - Upload Resume */}
              <div
                className={`px-4 py-3 rounded-full transition-all flex items-center gap-3 ${
                  currentStep === 1
                    ? 'bg-[#87CEEB] text-white'
                    : 'bg-white border border-gray-200 text-gray-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    currentStep === 1
                      ? 'bg-[#304E77] text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  <span className="text-xs font-semibold">1</span>
                </div>
                <span className={`font-medium ${
                  currentStep === 1 ? 'text-white' : 'text-gray-700'
                }`}>
                  Upload Resume
                </span>
              </div>

              {/* Step 2 - Code Review Session */}
              <div
                className={`px-4 py-3 rounded-full transition-all flex items-center gap-3 ${
                  currentStep === 2
                    ? 'bg-[#87CEEB] text-white'
                    : 'bg-white border border-gray-200 text-gray-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    currentStep === 2
                      ? 'bg-[#304E77] text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  <span className="text-xs font-semibold">2</span>
                </div>
                <span className={`font-medium ${
                  currentStep === 2 ? 'text-white' : 'text-gray-700'
                }`}>
                  Code Review Session
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Main Content */}
        <div className="flex-1 flex flex-col border border-[#87CEEB] rounded-2xl bg-white p-4 md:p-8 overflow-y-auto">
          {/* Heading */}
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Upload resume</h2>
          <p className="text-gray-600 mb-8">
            Please upload your resume to initiate the application process and help us evaluate your qualifications.
          </p>

          {/* File Upload Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-2xl p-6 md:p-12 mb-6 md:mb-8 transition-all ${
              isDragging
                ? 'border-[#87CEEB] bg-blue-50/50'
                : 'border-[#87CEEB] bg-gray-50/50'
            }`}
          >
            <div className="flex flex-col items-center justify-center">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-[#87CEEB] rounded-full flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <p className="text-base md:text-lg font-medium text-gray-900 mb-2">Drop your resume here</p>
              <p className="text-sm text-gray-600 mb-4">
                or{' '}
                <button
                  onClick={handleBrowseClick}
                  className="text-[#304E77] hover:underline font-medium"
                >
                  browse files
                </button>{' '}
                on your computer
              </p>
              <p className="text-xs text-gray-500">Supports PDF up to 3MB</p>
              {uploadedFile && (
                <div className="mt-4 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">
                  ✓ {uploadedFile.name}
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>

          {/* Next Button */}
          <div className="flex justify-end mt-auto pt-4 md:pt-6">
            <button
              onClick={handleNext}
              disabled={!uploadedFile}
              className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold transition-colors text-sm md:text-base ${
                uploadedFile
                  ? 'bg-[#304E77] hover:bg-[#253A5C] text-white cursor-pointer'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Next
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

