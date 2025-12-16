import { useState, useEffect } from 'react';
import { X, ArrowLeft, Check, X as XIcon } from 'lucide-react';
import { apiClient } from '../lib/api';

interface ForgotPasswordModalProps {
  initialEmail?: string;
  onSuccess: () => void;
  onBack: () => void;
}

export function ForgotPasswordModal({ initialEmail = '', onSuccess, onBack }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<'email' | 'code' | 'reset'>('email');
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordsMatch, setPasswordsMatch] = useState<boolean | null>(null);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Password validation
  const validatePassword = (pwd: string): string[] => {
    const errors: string[] = [];
    
    if (pwd.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    
    if (!/[A-Z]/.test(pwd)) {
      errors.push('Password must contain at least one capital letter');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) {
      errors.push('Password must contain at least one special symbol');
    }
    
    return errors;
  };

  const getPasswordChecks = (pwd: string) => {
    return {
      minLength: pwd.length >= 8,
      hasCapital: /[A-Z]/.test(pwd),
      hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd),
    };
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setNewPassword(newPassword);
    
    if (newPassword.length > 0) {
      const errors = validatePassword(newPassword);
      setPasswordErrors(errors);
    } else {
      setPasswordErrors([]);
    }
    
    if (confirmPassword.length > 0) {
      setPasswordsMatch(newPassword === confirmPassword);
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newConfirmPassword = e.target.value;
    setConfirmPassword(newConfirmPassword);
    
    if (newPassword.length > 0) {
      setPasswordsMatch(newPassword === newConfirmPassword);
    } else {
      setPasswordsMatch(null);
    }
  };

  // Handle code input
  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleRequestCode = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiClient.forgotPassword(email);
      setStep('code');
      setTimeLeft(900); // Reset timer
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    const codeString = code.join('');
    if (codeString.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiClient.verifyResetCode(email, codeString);
      setStep('reset');
      setError('');
    } catch (err: any) {
      setError(err.message || 'Invalid code. Please try again.');
      setCode(['', '', '', '', '', '']);
      document.getElementById('code-0')?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const codeString = code.join('');
    
    // Validate password
    const errors = validatePassword(newPassword);
    if (errors.length > 0) {
      setPasswordErrors(errors);
      setError('Please fix password requirements');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordsMatch(false);
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiClient.resetPassword(email, codeString, newPassword);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    setError('');

    try {
      await apiClient.resendResetCode(email);
      setTimeLeft(900); // Reset timer
      setCode(['', '', '', '', '', '']);
      document.getElementById('code-0')?.focus();
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/95 backdrop-blur-sm rounded-2xl p-8 w-full max-w-md border border-slate-700 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-white">
          {step === 'email' ? 'Forgot Password' : step === 'code' ? 'Enter Reset Code' : 'Reset Password'}
        </h2>
        <div className="w-5"></div> {/* Spacer for centering */}
      </div>

      {step === 'email' ? (
        <>
          <p className="text-slate-400 mb-6 text-center">
            Enter your email address and we'll send you a code to reset your password.
          </p>

          <div className="mb-6">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleRequestCode();
                }
              }}
              className="w-full bg-slate-800 text-white placeholder-slate-400 py-3.5 px-4 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:bg-slate-800/80"
              placeholder="Email address"
              required
              autoFocus
            />
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-400 px-4 py-3 rounded-lg text-sm border border-red-500/20 mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleRequestCode}
            disabled={loading || !email || !email.includes('@')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {loading ? 'Sending Code...' : 'Send Reset Code'}
          </button>
        </>
      ) : step === 'code' ? (
        <>
          <p className="text-slate-400 mb-6 text-center">
            We sent a 6-digit code to <span className="text-white font-medium">{email}</span>
          </p>

          <div className="flex justify-center gap-2 mb-6">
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
                className="w-12 h-14 text-center text-2xl font-bold bg-slate-800 text-white border-2 border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
              />
            ))}
          </div>

          {timeLeft > 0 ? (
            <p className="text-center text-slate-400 text-sm mb-4">
              Code expires in <span className="text-blue-400 font-medium">{formatTime(timeLeft)}</span>
            </p>
          ) : (
            <p className="text-center text-red-400 text-sm mb-4">
              Code has expired. Please request a new one.
            </p>
          )}

          {error && (
            <div className="bg-red-500/10 text-red-400 px-4 py-3 rounded-lg text-sm border border-red-500/20 mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleVerifyCode}
            disabled={loading || code.join('').length !== 6 || timeLeft <= 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>

          <button
            onClick={handleResendCode}
            disabled={loading || timeLeft > 0}
            className="w-full text-slate-400 hover:text-blue-400 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {timeLeft > 0 ? `Resend code in ${formatTime(timeLeft)}` : 'Resend Code'}
          </button>
        </>
      ) : (
        <>
          <p className="text-slate-400 mb-6 text-center">
            Enter your new password below
          </p>

          <div className="space-y-4">
            <div>
              <input
                type="password"
                value={newPassword}
                onChange={handlePasswordChange}
                className={`w-full bg-slate-800 text-white placeholder-slate-400 py-3.5 px-4 rounded-lg border transition-all duration-300 hover:bg-slate-800/80 ${
                  passwordErrors.length > 0 && newPassword.length > 0
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                    : newPassword.length > 0 && passwordErrors.length === 0
                    ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                    : 'border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-slate-600'
                }`}
                placeholder="New Password"
                required
              />
              {newPassword.length > 0 && (
                <div className="mt-3 space-y-2">
                  {(() => {
                    const checks = getPasswordChecks(newPassword);
                    return (
                      <>
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center justify-center w-5 h-5 rounded-full ${
                            checks.minLength 
                              ? 'bg-green-500/20 border-2 border-green-500' 
                              : 'bg-slate-700 border-2 border-slate-600'
                          }`}>
                            {checks.minLength ? (
                              <Check className="w-3 h-3 text-green-400" />
                            ) : (
                              <XIcon className="w-3 h-3 text-slate-500" />
                            )}
                          </div>
                          <span className={`text-sm ${
                            checks.minLength ? 'text-green-400' : 'text-slate-400'
                          }`}>
                            At least 8 characters
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center justify-center w-5 h-5 rounded-full ${
                            checks.hasCapital 
                              ? 'bg-green-500/20 border-2 border-green-500' 
                              : 'bg-slate-700 border-2 border-slate-600'
                          }`}>
                            {checks.hasCapital ? (
                              <Check className="w-3 h-3 text-green-400" />
                            ) : (
                              <XIcon className="w-3 h-3 text-slate-500" />
                            )}
                          </div>
                          <span className={`text-sm ${
                            checks.hasCapital ? 'text-green-400' : 'text-slate-400'
                          }`}>
                            One capital letter
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center justify-center w-5 h-5 rounded-full ${
                            checks.hasSpecial 
                              ? 'bg-green-500/20 border-2 border-green-500' 
                              : 'bg-slate-700 border-2 border-slate-600'
                          }`}>
                            {checks.hasSpecial ? (
                              <Check className="w-3 h-3 text-green-400" />
                            ) : (
                              <XIcon className="w-3 h-3 text-slate-500" />
                            )}
                          </div>
                          <span className={`text-sm ${
                            checks.hasSpecial ? 'text-green-400' : 'text-slate-400'
                          }`}>
                            One special symbol
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            <div>
              <input
                type="password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className={`w-full bg-slate-800 text-white placeholder-slate-400 py-3.5 px-4 rounded-lg border transition-all duration-300 hover:bg-slate-800/80 ${
                  confirmPassword.length > 0 && passwordsMatch === false
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                    : confirmPassword.length > 0 && passwordsMatch === true
                    ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                    : 'border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-slate-600'
                }`}
                placeholder="Confirm Password"
                required
              />
              {confirmPassword.length > 0 && (
                <div className="mt-2">
                  {passwordsMatch === true ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-green-500/20 border-2 border-green-500">
                        <Check className="w-3 h-3 text-green-400" />
                      </div>
                      <span className="text-sm text-green-400">Passwords match</span>
                    </div>
                  ) : passwordsMatch === false ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-red-500/20 border-2 border-red-500">
                        <XIcon className="w-3 h-3 text-red-400" />
                      </div>
                      <span className="text-sm text-red-400">Passwords do not match</span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-400 px-4 py-3 rounded-lg text-sm border border-red-500/20 mt-4">
              {error}
            </div>
          )}

          <button
            onClick={handleResetPassword}
            disabled={loading || passwordErrors.length > 0 || !passwordsMatch}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {loading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </>
      )}
    </div>
  );
}

