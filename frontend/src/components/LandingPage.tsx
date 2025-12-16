import { Mic, TrendingUp, Users, CheckCircle, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <img 
                src="/logo.png" 
                alt="InterviewRep Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-2xl font-bold text-slate-900">InterviewRep</span>
            </div>
            <button
              onClick={onGetStarted}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Master Your Interview Skills with
            <span className="text-blue-600"> AI-Powered Practice</span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Practice mock interviews, get real-time feedback, and improve your communication skills
            with our advanced AI interviewer. Perfect for job seekers, language learners, and professionals.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 flex items-center gap-2 text-lg"
            >
              Start Interview
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-2 gap-8 items-center">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 text-white shadow-xl">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold">Real Voice Interaction</h3>
              <p className="text-blue-100">
                Speak naturally with our AI interviewer using advanced speech recognition.
                Get evaluated on fluency, clarity, and confidence.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl border border-slate-200">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="AI" 
                  className="w-6 h-6 object-contain"
                />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Smart AI Feedback</h3>
              <p className="text-slate-600">
                Receive detailed, personalized feedback on your responses. Track improvement
                over time with comprehensive analytics.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-24">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
                1
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Choose Your Interview</h3>
              <p className="text-slate-600">
                Select from technical, business, or language practice modes. Pick your difficulty level.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
                2
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Practice & Respond</h3>
              <p className="text-slate-600">
                Answer questions via text or voice. Our AI adapts to your responses with intelligent follow-ups.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
                3
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Get Feedback</h3>
              <p className="text-slate-600">
                Receive detailed scores, insights, and actionable tips to improve your performance.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-24 bg-white rounded-2xl p-12 shadow-xl border border-slate-200">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              'Real-time voice interaction with AI',
              'Instant feedback and scoring',
              'Multiple interview categories',
              'Progress tracking and analytics',
              'Session recording and playback',
              'Personalized improvement tips',
              'Practice and interview modes',
              'Detailed performance reports',
            ].map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-lg">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-24 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-12 text-white">
            <h2 className="text-4xl font-bold mb-4">Ready to Ace Your Next Interview?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of professionals improving their interview skills with AI-powered practice.
            </p>
            <button
              onClick={onGetStarted}
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all transform hover:scale-105 text-lg"
            >
              Start Free Practice
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <img 
                src="/logo.png" 
                alt="InterviewRep Logo" 
                className="w-6 h-6 object-contain"
              />
              <span className="text-xl font-bold">InterviewRep</span>
            </div>
            <p className="text-slate-400">
              © 2025 InterviewRep. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
