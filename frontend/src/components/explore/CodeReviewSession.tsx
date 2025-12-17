import { useState } from 'react';
import { ArrowLeft, Mic, Video, Clock, MessageCircle, RotateCcw, Shield, ChevronRight, X } from 'lucide-react';

interface CodeReviewSessionProps {
  opportunityTitle: string;
  onBack: () => void;
  onNext?: () => void;
}

type PermissionType = 'camera' | 'microphone' | null;

export function CodeReviewSession({ opportunityTitle, onBack, onNext }: CodeReviewSessionProps) {
  const [currentStep] = useState(2);
  const [micEnabled, setMicEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [permissionType, setPermissionType] = useState<PermissionType>(null);

  const totalSteps = 2;
  const completedSteps = 1;
  const progress = (completedSteps / totalSteps) * 100;

  const handleMicClick = () => {
    if (!micEnabled) {
      setPermissionType('microphone');
      setShowPermissionModal(true);
    } else {
      setMicEnabled(false);
    }
  };

  const handleCameraClick = () => {
    if (!cameraEnabled) {
      setPermissionType('camera');
      setShowPermissionModal(true);
    } else {
      setCameraEnabled(false);
    }
  };

  const handleAllowPermission = async () => {
    if (permissionType === 'microphone') {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicEnabled(true);
      } catch (error) {
        console.error('Microphone permission denied:', error);
      }
    } else if (permissionType === 'camera') {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true });
        setCameraEnabled(true);
      } catch (error) {
        console.error('Camera permission denied:', error);
      }
    }
    setShowPermissionModal(false);
    setPermissionType(null);
  };

  const handleDenyPermission = () => {
    setShowPermissionModal(false);
    setPermissionType(null);
  };

  const handleCloseModal = () => {
    setShowPermissionModal(false);
    setPermissionType(null);
  };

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
          <span className="hidden md:inline text-gray-400">{opportunityTitle} Application</span>
        </button>
        <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm">
          <button className="text-gray-600 hover:text-gray-900 transition-colors">View listing</button>
          <button className="text-gray-600 hover:text-gray-900 transition-colors">FAQ</button>
          <button className="text-gray-600 hover:text-gray-900 transition-colors">Contact support</button>
        </div>
      </div>

      {/* Main Content - Three Column Layout */}
      <div className="flex flex-col xl:flex-row gap-4 md:gap-6 flex-1 min-h-0">
        {/* Left Sidebar - Application Steps */}
        <div className="w-full xl:w-[250px] flex-shrink-0 flex flex-col border border-[#87CEEB] rounded-2xl bg-white p-4 md:p-6">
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

        {/* Center Main Content - Code Review Session */}
        <div className="flex-1 flex flex-col border border-[#87CEEB] rounded-2xl bg-white p-4 md:p-8 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">Code Review Session</h2>
              <p className="text-sm md:text-base text-gray-600">Debug some pieces of code</p>
            </div>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs md:text-sm font-medium">
              29 min
            </span>
          </div>

          {/* Video/Camera Preview Area */}
          <div className="bg-gray-900 rounded-2xl p-6 md:p-12 mb-4 md:mb-6 flex flex-col items-center justify-center min-h-[300px] md:min-h-[400px]">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Camera permission required</h3>
              <p className="text-gray-400">
                You must enable camera access before joining the AI interview.
              </p>
            </div>

            {/* Device Controls */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleMicClick}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  micEnabled
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                <Mic className="w-6 h-6" />
              </button>
              <button
                onClick={handleCameraClick}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  cameraEnabled
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-white hover:bg-gray-100 text-gray-700'
                }`}
              >
                <Video className="w-6 h-6" />
              </button>
            </div>

            {/* Permission Verification Modal */}
            {showPermissionModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full mx-4 relative">
                  <button
                    onClick={handleCloseModal}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Verification</h3>
                  <p className="text-gray-700 mb-6">
                    You want to allow {permissionType === 'camera' ? 'camera' : 'microphone'} to this site?
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleDenyPermission}
                      className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors"
                    >
                      Denied
                    </button>
                    <button
                      onClick={handleAllowPermission}
                      className="flex-1 px-4 py-3 bg-[#304E77] hover:bg-[#253A5C] text-white rounded-xl font-semibold transition-colors"
                    >
                      Allow
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Device Settings/Troubleshooting */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Permission required</span>
              </div>
              <button className="text-sm text-[#304E77] hover:underline font-medium">Test your mic</button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">No device selected</span>
              <button className="text-sm text-[#304E77] hover:underline font-medium">Play test sound</button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Permission required</span>
              </div>
              <button className="text-sm text-[#304E77] hover:underline font-medium">Restart devices</button>
            </div>
            <div className="pt-2">
              <button className="text-sm text-[#304E77] hover:underline font-medium">
                Troubleshooting help View tips
              </button>
            </div>
          </div>

          {/* Bottom Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-auto pt-4 md:pt-6">
            <button
              onClick={onBack}
              className="px-4 md:px-6 py-2 md:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-colors text-sm md:text-base"
            >
              Back
            </button>
            <button className="px-4 md:px-6 py-2 md:py-3 bg-[#304E77] hover:bg-[#253A5C] text-white rounded-xl font-semibold transition-colors text-sm md:text-base">
              Test screenshare
            </button>
          </div>
        </div>

        {/* Right Sidebar - Things to know */}
        <div className="w-full xl:w-[250px] flex-shrink-0 flex flex-col border border-[#87CEEB] rounded-2xl bg-white p-4 md:p-6">
          <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4 md:mb-6">Things to know before starting</h3>
          
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-700">
                  Expect to spend ~29 minutes. Very short interviews may not be considered complete. Please answer thoughtfully.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-700">
                  Need assistance? Just ask. Tell the AI if you need a question repeated or more time.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-700">
                  3 of 3 interview retakes remaining. Reserve retakes for technical issues. Keep in mind that hiring managers can see your retake count.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-700">
                  Your data is in your control. Your responses are used only to assess your candidacy and are never used to train AI models.
                </p>
              </div>
            </div>
          </div>

          <button className="w-full px-4 md:px-6 py-2 md:py-3 bg-[#304E77] hover:bg-[#253A5C] text-white rounded-xl font-semibold transition-colors mb-2 text-sm md:text-base">
            Test screen share
          </button>
          <p className="text-xs text-gray-500 text-center">
            Screenshare is required for this interview
          </p>
        </div>
      </div>

      {/* Bottom Next Button */}
      <div className="flex justify-end mt-4 md:mt-6">
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-[#87CEEB] hover:bg-[#7BB8D4] text-[#304E77] rounded-xl font-semibold transition-colors text-sm md:text-base w-full sm:w-auto justify-center sm:justify-start"
        >
          Next
          <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </div>
  );
}

