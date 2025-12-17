import { useState } from 'react';
import { Mail, Lock, User, Check, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { VerificationModal } from './VerificationModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordsMatch, setPasswordsMatch] = useState<boolean | null>(null);
  const { signIn, signUp } = useAuth();

  // Password validation function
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

  // Check individual password requirements
  const getPasswordChecks = (pwd: string) => {
    return {
      minLength: pwd.length >= 8,
      hasCapital: /[A-Z]/.test(pwd),
      hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd),
    };
  };

  // Handle password change with validation
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    
    if (isSignUp && newPassword.length > 0) {
      const errors = validatePassword(newPassword);
      setPasswordErrors(errors);
    } else {
      setPasswordErrors([]);
    }
    
    // Check if passwords match when confirm password is filled
    if (isSignUp && confirmPassword.length > 0) {
      setPasswordsMatch(newPassword === confirmPassword);
    }
  };

  // Handle confirm password change
  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newConfirmPassword = e.target.value;
    setConfirmPassword(newConfirmPassword);
    
    if (isSignUp && password.length > 0) {
      setPasswordsMatch(password === newConfirmPassword);
    } else {
      setPasswordsMatch(null);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate password for signup
    if (isSignUp) {
      const errors = validatePassword(password);
      if (errors.length > 0) {
        setPasswordErrors(errors);
        setError('Please fix password requirements');
        return;
      }
      
      // Check if passwords match
      if (password !== confirmPassword) {
        setPasswordsMatch(false);
        setError('Passwords do not match');
        return;
      }
    }
    
    setLoading(true);

    try {
      if (isSignUp) {
        const { error, data } = await signUp(email, password, fullName);
        if (error) throw error;
        // Show verification modal
        setPendingEmail(email);
        setShowVerification(true);
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationComplete = () => {
    setShowVerification(false);
    onClose();
  };

  const handleBackFromVerification = () => {
    setShowVerification(false);
    setPendingEmail('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setError('');
    setPasswordErrors([]);
    setPasswordsMatch(null);
  };

  // Handle OAuth redirects (frontend only)
  const handleGoogleSignIn = () => {
    // Frontend redirect - backend will handle the actual OAuth flow
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 w-screen h-screen flex items-center justify-center bg-gray-50 overflow-auto relative py-8">
      {/* Content Card - Exact Figma Dimensions */}
      <div className="w-[520px] min-h-[546px] px-8 py-10 relative z-10 bg-white rounded-[24px] border border-[#87CEEB] my-auto">
        {showForgotPassword ? (
          <ForgotPasswordModal
            initialEmail={email}
            onSuccess={() => {
              setShowForgotPassword(false);
              setError('');
              setEmail('');
              setPassword('');
            }}
            onBack={() => {
              setShowForgotPassword(false);
              setError('');
            }}
          />
        ) : showVerification ? (
          <VerificationModal
            email={pendingEmail}
            onVerified={handleVerificationComplete}
            onBack={handleBackFromVerification}
          />
        ) : (
          <>
            {/* Header Section */}
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-4 text-center">
                {isSignUp ? 'Sign up to continue to your interview workspace.' : 'Log in to continue to your interview workspace.'}
              </p>
              
              {/* Avatar and Brand Section */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <img 
                    src="/logo.svg" 
                    alt="Logo" 
                    className="w-12 h-12 object-contain"
                  />
                  <div>
                    <div className="text-xl font-semibold text-gray-900">Ai</div>
                    <div className="text-xs text-gray-500">AI-powered interviews</div>
                  </div>
                </div>
                <a href="/help" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Need help?
                </a>
              </div>
            </div>

            {/* Title */}
            <div className="mb-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {isSignUp ? 'Welcome' : 'Welcome back'}
              </h1>
              <p className="text-gray-600 text-sm">
                {isSignUp 
                  ? 'Create an account to access your interview dashboard and applications.'
                  : 'Sign in to access your interview dashboard and applications.'}
              </p>
            </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isSignUp && (
            <div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-white text-gray-900 placeholder-gray-400 py-3 px-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400"
                placeholder="Full Name"
                required
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email address
              </label>
              <span className="text-xs text-gray-500">Work email preferred</span>
            </div>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white text-gray-900 placeholder-gray-400 py-3 px-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            {!isSignUp && (
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
            )}
            <input
              id="password"
              type="password"
              value={password}
              onChange={handlePasswordChange}
              className={`w-full bg-white text-gray-900 placeholder-gray-400 py-3 px-4 rounded-lg border transition-all duration-300 ${
                isSignUp && passwordErrors.length > 0 && password.length > 0
                  ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                  : isSignUp && password.length > 0 && passwordErrors.length === 0
                  ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                  : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400'
              }`}
              placeholder={isSignUp ? "Password" : "Enter your password"}
              required
              minLength={isSignUp ? 8 : 6}
            />
            {isSignUp && (
              <div className="mt-3 space-y-2">
                {password.length > 0 ? (
                  <div className="space-y-2">
                    {(() => {
                      const checks = getPasswordChecks(password);
                      const allValid = checks.minLength && checks.hasCapital && checks.hasSpecial;
                      
                      return (
                        <>
                          <div className="flex items-center gap-2 transition-all duration-300">
                            <div className={`flex items-center justify-center w-5 h-5 rounded-full transition-all duration-300 ${
                              checks.minLength 
                                ? 'bg-green-500/20 border-2 border-green-500' 
                                : 'bg-slate-700 border-2 border-slate-600'
                            }`}>
                              {checks.minLength ? (
                                <Check className="w-3 h-3 text-green-400" />
                              ) : (
                                <X className="w-3 h-3 text-slate-500" />
                              )}
                            </div>
                            <span className={`text-sm transition-colors duration-300 ${
                              checks.minLength ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              At least 8 characters
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 transition-all duration-300">
                            <div className={`flex items-center justify-center w-5 h-5 rounded-full transition-all duration-300 ${
                              checks.hasCapital 
                                ? 'bg-green-100 border-2 border-green-500' 
                                : 'bg-gray-100 border-2 border-gray-300'
                            }`}>
                              {checks.hasCapital ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <X className="w-3 h-3 text-gray-400" />
                              )}
                            </div>
                            <span className={`text-sm transition-colors duration-300 ${
                              checks.hasCapital ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              One capital letter
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 transition-all duration-300">
                            <div className={`flex items-center justify-center w-5 h-5 rounded-full transition-all duration-300 ${
                              checks.hasSpecial 
                                ? 'bg-green-100 border-2 border-green-500' 
                                : 'bg-gray-100 border-2 border-gray-300'
                            }`}>
                              {checks.hasSpecial ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <X className="w-3 h-3 text-gray-400" />
                              )}
                            </div>
                            <span className={`text-sm transition-colors duration-300 ${
                              checks.hasSpecial ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              One special symbol
                            </span>
                          </div>
                          
                          {allValid && (
                            <div className="mt-3 pt-3 border-t border-green-200">
                              <div className="flex items-center gap-2 animate-fadeIn">
                                <Check className="w-4 h-4 text-green-600" />
                                <span className="text-sm font-medium text-green-600">
                                  Password meets all requirements!
                                </span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 mb-2">Password requirements:</p>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      </div>
                      <span className="text-sm text-gray-500">At least 8 characters</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      </div>
                      <span className="text-sm text-gray-500">One capital letter</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      </div>
                      <span className="text-sm text-gray-500">One special symbol</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {isSignUp && (
            <div>
              <input
                type="password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className={`w-full bg-white text-gray-900 placeholder-gray-400 py-3 px-4 rounded-lg border transition-all duration-300 ${
                  confirmPassword.length > 0 && passwordsMatch === false
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                    : confirmPassword.length > 0 && passwordsMatch === true
                    ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                    : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400'
                }`}
                placeholder="Confirm Password"
                required
              />
              {confirmPassword.length > 0 && (
                <div className="mt-2">
                  {passwordsMatch === true ? (
                    <div className="flex items-center gap-2 animate-fadeIn">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-green-100 border-2 border-green-500">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm text-green-600">Passwords match</span>
                    </div>
                  ) : passwordsMatch === false ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 border-2 border-red-500">
                        <X className="w-3 h-3 text-red-600" />
                      </div>
                      <span className="text-sm text-red-600">Passwords do not match</span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border border-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (isSignUp && (passwordErrors.length > 0 || !passwordsMatch))}
            className="w-full bg-[#87CEEB] hover:bg-[#6BB6D6] text-[#304E77] py-3 px-4 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-[#304E77]/30 border-t-[#304E77] rounded-full animate-spin"></div>
                Please wait...
              </span>
            ) : (
              'Continue'
            )}
          </button>

          {/* Create Account Button */}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setPasswordErrors([]);
              setPassword('');
              setConfirmPassword('');
              setPasswordsMatch(null);
            }}
            className="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:bg-gray-50 hover:border-gray-400 mt-2"
          >
            {isSignUp ? 'Sign in instead' : 'Create account'}
          </button>
        </form>

        {/* OAuth Buttons */}
        <div className="mt-4">
          <div className="relative mb-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:bg-gray-50 hover:border-gray-400"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Google</span>
          </button>
        </div>

        {!isSignUp && (
          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setShowForgotPassword(true);
                setError('');
              }}
              className="text-gray-600 hover:text-blue-600 font-medium transition-all duration-300 text-sm hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        )}

        {/* Terms and Privacy Policy */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            By continuing, you agree to our{' '}
            <a href="/terms" className="text-blue-600 hover:text-blue-700 hover:underline">
              Terms
            </a>
            {' '}and{' '}
            <a href="/privacy" className="text-blue-600 hover:text-blue-700 hover:underline">
              Privacy Policy
            </a>
          </p>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
