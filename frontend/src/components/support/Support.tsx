import { useState } from 'react';
import {
  HelpCircle,
  Mail,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Send,
  CheckCircle,
} from 'lucide-react';
import { toast } from '../../utils/toast';

interface FAQ {
  question: string;
  answer: string;
}

const faqs: FAQ[] = [
  {
    question: 'How does live transcription work?',
    answer: 'Live transcription uses your device\'s microphone to capture audio and converts it to text in real-time using advanced speech recognition technology. The transcript appears as you speak, with automatic speaker detection.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, we use end-to-end encryption and make every effort to minimize the amount of data we collect. We do not record any audio or video; audio is processed in real-time and then immediately discarded.',
  },
  {
    question: 'Can I use this during video calls?',
    answer: 'Yes! InterviewRep works with any virtual meeting platform, including Google Meet, Zoom, Microsoft Teams, and more. Simply open the app in a separate browser tab or window.',
  },
  {
    question: 'What browsers are supported?',
    answer: 'InterviewRep works best in Chrome, Edge, and Firefox. Safari has limited speech recognition support. For the best experience, we recommend using Chrome or Edge.',
  },
  {
    question: 'How do I export my transcripts?',
    answer: 'You can export transcripts in multiple formats. Click the "Download" button on any conversation in the archive, and choose between TXT or PDF formats. PDF export is coming soon.',
  },
  {
    question: 'Can I edit transcripts after they\'re saved?',
    answer: 'Currently, transcripts are saved as-is from the live transcription. We\'re working on an edit feature that will allow you to make corrections after the session.',
  },
];

export function Support() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: '',
    email: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      setContactForm({ subject: '', message: '', email: '' });
      toast.success('Support request submitted. We\'ll get back to you soon!');
    }, 1000);
  };

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Support Center</h2>
          <p className="text-slate-600">
            Find answers to common questions or contact our support team
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-slate-900">{faqs.length}</p>
                <p className="text-sm text-slate-600">FAQs</p>
              </div>
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-slate-900">&lt;24h</p>
                <p className="text-sm text-slate-600">Response Time</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-slate-900">24/7</p>
                <p className="text-sm text-slate-600">Support Available</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h3>
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                >
                  <span className="font-semibold text-slate-900 text-left">{faq.question}</span>
                  {expandedFAQ === index ? (
                    <ChevronUp className="w-5 h-5 text-slate-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-600 flex-shrink-0" />
                  )}
                </button>
                {expandedFAQ === index && (
                  <div className="px-4 pb-4 text-slate-600 animate-fadeIn">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="w-6 h-6 text-blue-600" />
            <h3 className="text-2xl font-bold text-slate-900">Contact Support</h3>
          </div>
          <p className="text-slate-600 mb-6">
            Can't find what you're looking for? Send us a message and we'll get back to you as soon as possible.
          </p>

          <form onSubmit={handleSubmitContact} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="What can we help you with?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Message
              </label>
              <textarea
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
                rows={6}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Please describe your issue or question in detail..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

