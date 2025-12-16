import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient } from '../lib/api';

interface User {
  id: string;
  email: string;
}

interface ResumeFile {
  id: string;
  fileName: string;
  fileType: string;
  fileData: string;
  fileSize: number;
  uploadedAt: string;
  extractedText: string;
  resumeRole: string;
}

interface Profile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'user' | 'admin';
  resume?: string;
  resumes?: ResumeFile[];
  selectedResumeId?: string | null;
  jobDescription?: string;
  resumeRole?: string;
  credits?: number;
  subscriptionPlan?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  // NEW: Added error state to track connection errors
  error: string | null;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any; data?: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<{ error: any }>;
  resendVerificationCode: (email: string) => Promise<{ error: any }>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  // NEW: Added error state to track connection errors
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    // NEW: Clear error at start of auth check
    setError(null);
    try {
      const token = apiClient.getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      // NEW: Add timeout to prevent hanging (10 seconds)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Auth check timed out. Please check if the backend server is running.')), 10000);
      });

      // NEW: Race between API call and timeout
      const data = await Promise.race([
        apiClient.getMe(),
        timeoutPromise
      ]) as any;

      // OLD CODE (kept for reference)
      // const data = await apiClient.getMe();

      if (data.user && data.profile) {
        setUser(data.user);
        // Also fetch full profile to get resume and job description
        try {
          const fullProfile = await apiClient.getProfile();
          // Use fullProfile role first, then fallback to data.profile.role
          const userRole = (fullProfile.role || data.profile.role || 'user') as 'user' | 'admin';
          setProfile({
            id: fullProfile._id,
            email: data.profile.email,
            fullName: data.profile.fullName,
            avatarUrl: data.profile.avatarUrl,
            role: userRole,
            resume: fullProfile.resume || '',
            resumes: fullProfile.resumes || [],
            selectedResumeId: fullProfile.selectedResumeId || null,
            jobDescription: fullProfile.jobDescription || '',
            resumeRole: fullProfile.resumeRole || '',
            credits: fullProfile.credits !== undefined ? fullProfile.credits : 10,
            subscriptionPlan: fullProfile.subscriptionPlan || 'free',
          });
        } catch (profileError: any) {
          // NEW: Improved error logging for profile fetch failure
          console.warn('Failed to fetch full profile, using basic profile:', profileError);
          // Fallback to basic profile if full profile fetch fails
          // OLD CODE (kept for reference)
          // } catch {
          setProfile({
            id: data.profile.id,
            email: data.profile.email,
            fullName: data.profile.fullName,
            avatarUrl: data.profile.avatarUrl,
            role: data.profile.role as 'user' | 'admin',
            resume: '',
            resumes: [],
            selectedResumeId: null,
            jobDescription: '',
            resumeRole: '',
            credits: 10,
            subscriptionPlan: 'free',
          });
        }
      }
    } catch (error: any) {
      // NEW: Improved error logging with detailed information
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorDetails = {
        error,
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
        type: error?.constructor?.name,
        name: error?.name,
      };
      console.error('Auth check error:', errorDetails);
      
      // NEW: Set user-friendly error message
      setError(errorMessage || 'Failed to connect to the server. Please check if the backend is running.');
      apiClient.setToken(null);

      // OLD CODE (commented out - replaced with improved error handling above)
      // console.error('Auth check error:', error);
      // apiClient.setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const data = await apiClient.signUp(email, password, fullName);
      // Don't set user/profile yet - they need to verify first
      return { error: null, data };
    } catch (error: any) {
      return { error: error.message || 'Sign up failed' };
    }
  };

  const verifyEmail = async (email: string, code: string) => {
    try {
      const data = await apiClient.verifyEmail(email, code);
      setUser(data.user);
      if (data.profile) {
        setProfile({
          id: data.profile.id,
          email: data.profile.email,
          fullName: data.profile.fullName,
          avatarUrl: null,
          role: data.profile.role as 'user' | 'admin',
          resume: data.profile.resume || '',
          resumes: data.profile.resumes || [],
          selectedResumeId: data.profile.selectedResumeId || null,
          jobDescription: data.profile.jobDescription || '',
          resumeRole: data.profile.resumeRole || '',
          credits: data.profile.credits !== undefined ? data.profile.credits : 10,
          subscriptionPlan: data.profile.subscriptionPlan || 'free',
        });
      }
      return { error: null };
    } catch (error: any) {
      return { error: error.message || 'Verification failed' };
    }
  };

  const resendVerificationCode = async (email: string) => {
    try {
      await apiClient.resendVerificationCode(email);
      return { error: null };
    } catch (error: any) {
      return { error: error.message || 'Failed to resend code' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await apiClient.signIn(email, password);
      setUser(data.user);
      if (data.profile) {
        // Fetch full profile to get complete role information
        try {
          const fullProfile = await apiClient.getProfile();
          // Use fullProfile role first, then fallback to data.profile.role
          const userRole = (fullProfile.role || data.profile.role || 'user') as 'user' | 'admin';
          setProfile({
            id: fullProfile._id,
            email: data.profile.email,
            fullName: data.profile.fullName,
            avatarUrl: data.profile.avatarUrl,
            role: userRole,
            resume: fullProfile.resume || '',
            resumes: fullProfile.resumes || [],
            selectedResumeId: fullProfile.selectedResumeId || null,
            jobDescription: fullProfile.jobDescription || '',
            resumeRole: fullProfile.resumeRole || '',
            credits: fullProfile.credits !== undefined ? fullProfile.credits : 10,
            subscriptionPlan: fullProfile.subscriptionPlan || 'free',
          });
        } catch {
          // Fallback to basic profile
          setProfile({
            id: data.profile.id,
            email: data.profile.email,
            fullName: data.profile.fullName,
            avatarUrl: data.profile.avatarUrl,
            role: (data.profile.role || 'user') as 'user' | 'admin',
            resume: data.profile.resume || '',
            resumes: data.profile.resumes || [],
            selectedResumeId: data.profile.selectedResumeId || null,
            jobDescription: data.profile.jobDescription || '',
            resumeRole: data.profile.resumeRole || '',
            credits: data.profile.credits !== undefined ? data.profile.credits : 10,
            subscriptionPlan: data.profile.subscriptionPlan || 'free',
          });
        }
      }
      return { error: null };
    } catch (error: any) {
      return { error: error.message || 'Sign in failed' };
    }
  };

  const signOut = async () => {
    apiClient.setToken(null);
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('No user logged in') };

    try {
      const updated = await apiClient.updateProfile({
        fullName: updates.fullName,
        avatarUrl: updates.avatarUrl,
        resume: updates.resume,
        resumes: updates.resumes,
        selectedResumeId: updates.selectedResumeId,
        jobDescription: updates.jobDescription,
        credits: updates.credits,
        subscriptionPlan: updates.subscriptionPlan,
      });

      if (profile) {
        setProfile({
          ...profile,
          fullName: updated.fullName,
          avatarUrl: updated.avatarUrl,
          resume: updated.resume || '',
          resumes: updated.resumes || profile?.resumes || [],
          selectedResumeId: updated.selectedResumeId !== undefined ? updated.selectedResumeId : (profile?.selectedResumeId || null),
          jobDescription: updated.jobDescription || '',
          resumeRole: updated.resumeRole || '',
          credits: updated.credits !== undefined ? updated.credits : (profile?.credits || 10),
          subscriptionPlan: updated.subscriptionPlan || profile?.subscriptionPlan || 'free',
        });
      }

      return { error: null };
    } catch (error: any) {
      return { error: error.message || 'Update failed' };
    }
  };

  const value = {
    user,
    profile,
    loading,
    // NEW: Expose error state in context
    error,
    signUp,
    signIn,
    signOut,
    verifyEmail,
    resendVerificationCode,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
