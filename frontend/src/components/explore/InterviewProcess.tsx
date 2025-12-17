import { useState } from 'react';
import { Clock, RotateCcw, CheckCircle, Mic, Headphones, Play, ArrowLeft } from 'lucide-react';
import { CodeReviewSession } from './CodeReviewSession';

interface InterviewProcessProps {
  opportunityTitle: string;
  onBack: () => void;
  onStartInterview?: () => void;
}

export function InterviewProcess({ opportunityTitle, onBack, onStartInterview }: InterviewProcessProps) {
  const [showCodeReviewSession, setShowCodeReviewSession] = useState(false);

  const handleStartInterview = () => {
    setShowCodeReviewSession(true);
  };

  const handleBackFromCodeReview = () => {
    setShowCodeReviewSession(false);
  };

  const handleNextFromCodeReview = () => {
    if (onStartInterview) {
      onStartInterview();
    }
  };

  // Show Code Review Session if user clicked Start Interview
  if (showCodeReviewSession) {
    return (
      <CodeReviewSession
        opportunityTitle={opportunityTitle}
        onBack={handleBackFromCodeReview}
        onNext={handleNextFromCodeReview}
      />
    );
  }
  return (
    <div className="flex flex-col h-full w-full p-3 md:p-6">
      {/* Top Navigation Bar */}
      <div className="flex items-center mb-4 md:mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors text-sm md:text-base"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go back</span>
        </button>
      </div>

      {/* Main Content - Centered Card */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-4 md:p-8">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#87CEEB] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">AI</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">Interview Process</h1>
            <p className="text-sm md:text-base text-gray-600 mb-4">
              Here's how your AI-powered interview will work before we get started.
            </p>
            <button className="px-3 md:px-4 py-1.5 md:py-2 bg-[#87CEEB] text-white rounded-full text-xs md:text-sm font-medium">
              Step 3 - Interview instructions
            </button>
          </div>

          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Interview setup</span>
              <span className="text-sm text-gray-600">Step 3 of 3</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-[#87CEEB] h-2 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>

          {/* AI Interviewer Message */}
          <div className="bg-[#87CEEB] rounded-2xl p-6 mb-8">
            <div className="mb-2">
              <span className="text-sm font-semibold text-white">Your AI interviewer</span>
            </div>
            <p className="text-white">
              I will ask you a series of questions. Please answer clearly. If you're unsure about something, feel free to ask me!
            </p>
          </div>

          {/* Interview Guidelines */}
          <div className="mb-8">
            <p className="text-gray-700 mb-4">
              This interview is conversational and designed to feel like a real discussion, not a test.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-gray-900 font-medium mb-1">There is no time limit per question, but answering within 1-2 minutes keeps the flow natural.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <RotateCcw className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-gray-900 font-medium mb-1">You can ask to repeat or clarify any question at any time.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-gray-900 font-medium mb-1">When you're happy with your answer, we'll automatically move to the next question.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Microphone and Audio Instructions */}
          <div className="bg-blue-50 border-2 border-[#87CEEB] rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">How to use your microphone and audio.</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                  <Mic className="w-5 h-5 text-[#304E77]" />
                </div>
                <div>
                  <p className="text-gray-900 font-semibold mb-1">Speak</p>
                  <p className="text-gray-700 text-sm">
                    Use your microphone to answer questions out loud, as you would in a real interview.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                  <Headphones className="w-5 h-5 text-[#304E77]" />
                </div>
                <div>
                  <p className="text-gray-900 font-semibold mb-1">Listen</p>
                  <p className="text-gray-700 text-sm">
                    You'll hear each question and can also read it on screen for clarity.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                  <Play className="w-5 h-5 text-[#304E77]" />
                </div>
                <div>
                  <p className="text-gray-900 font-semibold mb-1">Proceed</p>
                  <p className="text-gray-700 text-sm">
                    When you're ready, start the interview. You can take a short pause between questions if needed.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Start Interview Button */}
          <div className="text-center mb-4 md:mb-6">
            <button
              onClick={handleStartInterview}
              className="bg-[#304E77] hover:bg-[#253A5C] text-white px-6 md:px-12 py-3 md:py-4 rounded-xl font-bold text-base md:text-lg transition-colors w-full sm:w-auto"
            >
              Start Interview
            </button>
          </div>

          {/* Disclaimers */}
          <div className="text-center space-y-2 text-sm text-gray-600">
            <p>
              By starting, you agree to have your responses recorded and shared with the hiring team for evaluation.
            </p>
            <p>
              You're almost ready. Once you start, stay in a quiet place and close any distractions. By starting, you agree to the interview terms and privacy policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

