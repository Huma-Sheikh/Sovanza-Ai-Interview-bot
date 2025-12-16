import { useState, useEffect } from 'react';
import { Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '../utils/toast';

interface VerificationModalProps {
  email: string;
  onVerified: () => void;
  onBack: () => void;
}

export function VerificationModal({ email, onVerified, onBack }: VerificationModalProps) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds
  const { verifyEmail, resendVerificationCode } = useAuth();

  // Countdown timer - counts down from 15 minutes to 0
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedCode = value.slice(0, 6).split('');
      const newCode = [...code];
      pastedCode.forEach((char, i) => {
        if (index + i < 6 && /^\d$/.test(char)) {
          newCode[index + i] = char;
        }
      });
      setCode(newCode);
      // Focus next empty input or submit
      const nextIndex = Math.min(index + pastedCode.length, 5);
      const nextInput = document.getElementById(`code-${nextIndex}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
      return;
    }

    if (!/^\d$/.test(value) && value !== '') return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
    }

    // Auto-submit when all 6 digits are entered
    if (newCode.every(digit => digit !== '') && newCode.length === 6) {
      handleVerify(newCode.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      if (prevInput) {
        (prevInput as HTMLInputElement).focus();
      }
    }
  };

  const handleVerify = async (verificationCode?: string) => {
    const codeToVerify = verificationCode || code.join('');
    if (codeToVerify.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await verifyEmail(email, codeToVerify);
      if (error) {
        setError(error);
        setCode(['', '', '', '', '', '']);
        document.getElementById('code-0')?.focus();
      } else {
        toast.success('Email verified successfully!');
        onVerified();
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
      setCode(['', '', '', '', '', '']);
      document.getElementById('code-0')?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setCode(['', '', '', '', '', '']); // Clear the code inputs
    setTimeLeft(15 * 60); // Reset timer to 15 minutes

    try {
      const { error } = await resendVerificationCode(email);
      if (error) {
        setError(error);
      } else {
        toast.success('New verification code sent to your email');
        // Focus first input
        setTimeout(() => {
          document.getElementById('code-0')?.focus();
        }, 100);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="max-w-md w-full px-4 relative z-10">
      {/* Title */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-blue-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
          <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Verify Your Email
          </span>
        </h1>
        <p className="text-slate-400 text-sm mt-2">
          We've sent a 6-digit verification code to
        </p>
        <p className="text-white font-medium mt-1">{email}</p>
        <div className="mt-3">
          {timeLeft > 0 ? (
            <div className="flex items-center justify-center gap-2">
              <p className="text-slate-400 text-sm">Code expires in</p>
              <div className="bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
                <span className="text-blue-400 font-bold text-lg tabular-nums">{formatTime(timeLeft)}</span>
              </div>
            </div>
          ) : (
            <p className="text-red-400 text-sm font-medium">
              Code expired. Please request a new one.
            </p>
          )}
        </div>
      </div>

      {/* Code Input */}
      <div className="mb-6">
        <div className="flex justify-center gap-2 mb-4">
          {code.map((digit, index) => (
            <input
              key={index}
              id={`code-${index}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-14 bg-slate-800 text-white text-center text-2xl font-bold rounded-lg border-2 border-slate-700 focus:border-blue-500 focus:outline-none transition-all"
              autoFocus={index === 0}
            />
          ))}
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 px-4 py-3 rounded-lg text-sm border border-red-500/20 text-center mb-4">
            {error}
          </div>
        )}

        <button
          onClick={() => handleVerify()}
          disabled={loading || code.some(d => !d)}
          className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3.5 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl hover:shadow-blue-500/20 relative overflow-hidden group"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Verifying...
            </span>
          ) : (
            'Verify Email'
          )}
        </button>
      </div>

      {/* Resend Code */}
      <div className="text-center">
        <p className="text-slate-400 text-sm mb-2">Didn't receive the code?</p>
        <button
          onClick={handleResend}
          disabled={resending || timeLeft > 0}
          className="text-blue-400 hover:text-blue-300 font-medium transition-colors text-sm inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
          {resending ? 'Sending...' : timeLeft > 0 ? `Resend Code (${formatTime(timeLeft)})` : 'Resend Code'}
        </button>
      </div>

      {/* Back Button */}
      <div className="mt-6 text-center">
        <button
          onClick={onBack}
          className="text-white hover:text-slate-300 font-medium transition-colors text-sm"
        >
          ← Back to Sign Up
        </button>
      </div>
    </div>
  );
}

