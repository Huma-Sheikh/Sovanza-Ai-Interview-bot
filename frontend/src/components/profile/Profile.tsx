import { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Upload, Cloud, X } from 'lucide-react';
import { Availability } from './Availability';
import { WorkPreferences } from './WorkPreferences';
import { Communications } from './Communications';
import { Account } from './Account';

export function Profile() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'resume' | 'availability' | 'workPreferences' | 'communications' | 'account'>('resume');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phoneCode: '+1',
    phoneNumber: '',
    email: profile?.email || '',
    country: '',
    city: '',
    linkedInUrl: '',
    noLinkedIn: false,
    summary: '',
  });

  const [errors, setErrors] = useState({
    fullName: true,
    city: true,
    linkedInUrl: true,
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (field === 'fullName' || field === 'city' || field === 'linkedInUrl') {
      setErrors({ ...errors, [field]: !value || (typeof value === 'string' && value.trim() === '') });
    }
    if (field === 'noLinkedIn' && value === true) {
      setErrors({ ...errors, linkedInUrl: false });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.type === 'application/pdf' && file.size <= 3 * 1024 * 1024) {
      // Handle file upload
      console.log('File selected:', file);
    } else {
      alert('Please upload a PDF file up to 3MB');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="h-full">
      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-1 border-b border-gray-300">
          <button
            onClick={() => setActiveTab('resume')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'resume'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Resume
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'availability'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Availability
          </button>
          <button
            onClick={() => setActiveTab('workPreferences')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'workPreferences'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Work Preferences
          </button>
          <button
            onClick={() => setActiveTab('communications')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'communications'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Communications
          </button>
          <button
            onClick={() => setActiveTab('account')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'account'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Account
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'resume' && (
        <div className="space-y-6">
          {/* Resume Header */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Resume</h2>
            <p className="text-gray-600">This will be shown to companies to find you opportunities.</p>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                placeholder="Enter your full name"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none ${
                  errors.fullName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.fullName && (
                <p className="text-sm text-red-500 mt-1">Full name is required</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <div className="flex gap-2">
                <div className="relative">
                  <select
                    value={formData.phoneCode}
                    onChange={(e) => handleInputChange('phoneCode', e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none appearance-none bg-white"
                  >
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+91">+91</option>
                  </select>
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-lg">🇺🇸</span>
                </div>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  placeholder="Phone number"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Example@gmail.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
              />
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
              <select
                value={formData.country}
                onChange={(e) => handleInputChange('country', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
              >
                <option value="">Select Country</option>
                <option value="US">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="IN">India</option>
              </select>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Enter your city"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.city && (
                <p className="text-sm text-red-500 mt-1">City is required</p>
              )}
            </div>

            {/* LinkedIn URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                value={formData.linkedInUrl}
                onChange={(e) => handleInputChange('linkedInUrl', e.target.value)}
                placeholder="https://www.linkedin.com/in/"
                disabled={formData.noLinkedIn}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none ${
                  errors.linkedInUrl ? 'border-red-500' : 'border-gray-300'
                } ${formData.noLinkedIn ? 'bg-gray-100' : ''}`}
              />
              {errors.linkedInUrl && !formData.noLinkedIn && (
                <p className="text-sm text-red-500 mt-1">Linkedin URL is required</p>
              )}
              <div className="mt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={formData.noLinkedIn}
                    onChange={(e) => handleInputChange('noLinkedIn', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-600">I don't have a LinkedIn</span>
                </label>
              </div>
            </div>

            {/* Resume Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resume</label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                  isDragging ? 'border-[#304E77] bg-[#B8D4E8]/20' : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <Cloud className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-700 font-medium mb-1">Drop your resume here</p>
                <p className="text-gray-600 text-sm mb-2">or browse files on your computer</p>
                <p className="text-gray-500 text-xs">Supports PDF up to 3MB</p>
              </div>
            </div>

            {/* Summary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Summary</label>
              <textarea
                value={formData.summary}
                onChange={(e) => handleInputChange('summary', e.target.value)}
                placeholder="Profile summary"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none resize-none"
              />
            </div>

            {/* Resume Status */}
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="w-5 h-5 text-gray-400" />
                <p className="text-gray-700 font-medium">Resume not found</p>
              </div>
              <p className="text-gray-600 text-sm mb-4">Please upload a resume to access this page.</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#304E77] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#2a4268] transition-colors"
              >
                Upload Resume
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Other Tabs */}
      {activeTab === 'availability' && <Availability />}

      {activeTab === 'workPreferences' && <WorkPreferences />}

      {activeTab === 'communications' && <Communications />}

      {activeTab === 'account' && <Account />}
    </div>
  );
}

