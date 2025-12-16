import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../lib/api';
import { openAIService } from '../services/openai';
import { speechService } from '../services/speech';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  ArrowLeft,
  Loader,
  CheckCircle,
} from 'lucide-react';

interface Message {
  role: 'ai' | 'user';
  content: string;
  timestamp: Date;
}

interface InterviewSimulatorProps {
  onBack: () => void;
  mode: 'practice' | 'interview';
  templateId?: string;
}

export function InterviewSimulator({ onBack, mode, templateId }: InterviewSimulatorProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [category, setCategory] = useState('tech');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<Date>(new Date());

  useEffect(() => {
    initializeSession();
    return () => {
      speechService.stop();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeSession = async () => {
    if (!user) return;

    try {
      const data = await apiClient.createSession({
        templateId: templateId || null,
        mode,
        status: 'in_progress',
        transcript: [],
      });

      setSessionId(data._id);

      const greeting = mode === 'interview'
        ? "Hello! I'm your AI interviewer. I'll be asking you a series of questions to assess your skills. Take your time with each answer. Let's begin with our first question."
        : "Hi! I'm here to help you practice. Feel free to take your time and don't worry about mistakes. Let's start whenever you're ready.";

      addMessage('ai', greeting);
      if (voiceEnabled) {
        speakText(greeting);
      }

      setTimeout(() => askQuestion(), 2000);
    } catch (error) {
      console.error('Error initializing session:', error);
    }
  };

  const addMessage = (role: 'ai' | 'user', content: string) => {
    setMessages((prev) => [...prev, { role, content, timestamp: new Date() }]);
  };

  const askQuestion = async () => {
    if (questionCount >= 5 && mode === 'interview') {
      await endInterview();
      return;
    }

    setLoading(true);
    try {
      const previousQuestions = messages
        .filter((m) => m.role === 'ai')
        .map((m) => m.content);

      const question = await openAIService.generateInterviewQuestion(
        category,
        difficulty,
        previousQuestions
      );

      addMessage('ai', question.question);
      if (voiceEnabled) {
        speakText(question.question);
      }
      setQuestionCount((prev) => prev + 1);
    } catch (error) {
      console.error('Error generating question:', error);
      addMessage('ai', "Let me ask you this: Can you tell me about your experience?");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    addMessage('user', userMessage);

    await updateTranscript(userMessage, 'user');

    setLoading(true);
    try {
      const lastQuestion = messages
        .filter((m) => m.role === 'ai')
        .slice(-1)[0]?.content || '';

      const feedback = await openAIService.evaluateAnswer(
        lastQuestion,
        userMessage,
        category
      );

      await saveFeedback(feedback);

      if (mode === 'interview') {
        const response = `Thank you for your answer. ${feedback.detailedFeedback} Let's move on to the next question.`;
        addMessage('ai', response);
        if (voiceEnabled) {
          speakText(response);
        }
        setTimeout(() => askQuestion(), 3000);
      } else {
        const followUp = await openAIService.generateFollowUp(lastQuestion, userMessage);
        addMessage('ai', followUp);
        if (voiceEnabled) {
          speakText(followUp);
        }
      }
    } catch (error) {
      console.error('Error processing answer:', error);
      addMessage('ai', "Thank you. Let's continue.");
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if (!speechService.isSupported()) {
      alert('Speech recognition is not supported in your browser');
      return;
    }

    setIsListening(true);
    speechService.startListening(
      (transcript) => {
        setInput(transcript);
        setIsListening(false);
      },
      (error) => {
        console.error('Speech recognition error:', error);
        setIsListening(false);
      }
    );
  };

  const stopListening = () => {
    speechService.stopListening();
    setIsListening(false);
  };

  const speakText = (text: string) => {
    setIsSpeaking(true);
    speechService.speak(text, () => {
      setIsSpeaking(false);
    });
  };

  const toggleVoice = () => {
    if (isSpeaking) {
      speechService.stop();
      setIsSpeaking(false);
    }
    setVoiceEnabled(!voiceEnabled);
  };

  const updateTranscript = async (content: string, role: string) => {
    if (!sessionId) return;

    try {
      const session = await apiClient.getSession(sessionId);
      const transcript = session.transcript || [];
      transcript.push({ role, content, timestamp: new Date() });

      await apiClient.updateSession(sessionId, { transcript });
    } catch (error) {
      console.error('Error updating transcript:', error);
    }
  };

  const saveFeedback = async (feedback: any) => {
    if (!sessionId || !user) return;

    try {
      await apiClient.createFeedback({
        sessionId: sessionId,
        overallScore: feedback.overall,
        communicationScore: feedback.communication,
        knowledgeScore: feedback.knowledge,
        fluencyScore: feedback.fluency,
        confidenceScore: feedback.confidence,
        strengths: feedback.strengths,
        improvements: feedback.improvements,
        detailedFeedback: feedback.detailedFeedback,
      });
    } catch (error) {
      console.error('Error saving feedback:', error);
    }
  };

  const endInterview = async () => {
    if (!sessionId || !user) return;

    const duration = Math.floor((new Date().getTime() - startTimeRef.current.getTime()) / 1000);

    try {
      await apiClient.updateSession(sessionId, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        durationSeconds: duration,
      });

      const analytics = await apiClient.getAnalytics();

      if (analytics) {
        await apiClient.updateAnalytics({
          totalSessions: analytics.totalSessions + 1,
          completedSessions: analytics.completedSessions + 1,
          totalDurationMinutes: analytics.totalDurationMinutes + Math.floor(duration / 60),
          lastSessionAt: new Date().toISOString(),
        });
      }

      addMessage('ai', "Thank you for completing the interview! You can review your feedback in your dashboard.");
    } catch (error) {
      console.error('Error ending interview:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">
              Question {questionCount} / {mode === 'interview' ? '5' : '∞'}
            </span>
            <button
              onClick={toggleVoice}
              className="p-2 rounded-lg hover:bg-slate-100"
            >
              {voiceEnabled ? (
                <Volume2 className="w-5 h-5 text-blue-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-900'
                }`}
              >
                <p className="text-base leading-relaxed">{message.content}</p>
                <span className="text-xs opacity-70 mt-2 block">
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4">
                <Loader className="w-5 h-5 animate-spin text-blue-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white border-t border-slate-200 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your answer..."
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
            <button
              onClick={isListening ? stopListening : startListening}
              className={`p-3 rounded-lg transition-colors ${
                isListening
                  ? 'bg-red-100 text-red-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              disabled={loading}
            >
              {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            <button
              onClick={handleSendMessage}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              disabled={loading || !input.trim()}
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
