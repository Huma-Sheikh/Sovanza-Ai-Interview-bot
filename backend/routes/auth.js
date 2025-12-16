import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import UserAnalytics from '../models/UserAnalytics.js';
import { authenticate, JWT_SECRET } from '../middleware/auth.js';
import { sendVerificationCode, sendPasswordResetCode } from '../utils/email.js';

const router = express.Router();

// Sign up
router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now

    // Create user (not verified yet)
    const user = new User({ 
      email, 
      password,
      isVerified: false,
      verificationCode,
      codeExpiresAt,
    });
    await user.save();

    // Create profile
    const profile = new Profile({
      userId: user._id,
      email,
      fullName,
      role: 'user',
    });
    await profile.save();

    // Link profile to user
    user.profile = profile._id;
    await user.save();

    // Create analytics entry
    const analytics = new UserAnalytics({ userId: profile._id });
    await analytics.save();

    // Send verification code via email
    try {
      await sendVerificationCode(email, verificationCode, fullName);
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
      // Continue even if email fails (code is logged in development)
    }

    // Don't generate token yet - user needs to verify first
    res.status(201).json({
      message: 'Verification code sent to your email',
      userId: user._id.toString(),
      email: user.email,
    });
  } catch (error) {
    console.error('Signup error:', error);
    // Return more detailed error for debugging
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorDetails = process.env.NODE_ENV === 'development' 
      ? { error: errorMessage, stack: error instanceof Error ? error.stack : undefined }
      : { error: 'Error creating user' };
    res.status(500).json(errorDetails);
  }
});

// Verify email with code
router.post('/verify', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and verification code are required' });
    }

    const user = await User.findOne({ email }).populate('profile');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Check if code matches
    if (user.verificationCode !== code) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    // Check if code expired
    if (user.codeExpiresAt && new Date() > user.codeExpiresAt) {
      return res.status(400).json({ error: 'Verification code has expired' });
    }

    // Verify user
    user.isVerified = true;
    user.verificationCode = null;
    user.codeExpiresAt = null;
    await user.save();

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Email verified successfully',
      user: {
        id: user._id.toString(),
        email: user.email,
      },
      profile: user.profile ? {
        id: user.profile._id.toString(),
        email: user.profile.email,
        fullName: user.profile.fullName,
        role: user.profile.role || 'user',
      } : null,
      token,
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Error verifying email' });
  }
});

// Resend verification code
router.post('/resend-code', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email }).populate('profile');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Generate new verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.verificationCode = verificationCode;
    user.codeExpiresAt = codeExpiresAt;
    await user.save();

    // Send verification code via email
    try {
      await sendVerificationCode(email, verificationCode, user.profile?.fullName || 'User');
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
    }

    res.json({
      message: 'Verification code resent to your email',
    });
  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({ error: 'Error resending verification code' });
  }
});

// Sign in
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).populate('profile');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({ 
        error: 'Your account has been deactivated. Please contact support.',
      });
    }

    // Check if user is verified (admin accounts can bypass verification)
    const isAdmin = user.profile?.role === 'admin';
    if (!user.isVerified && !isAdmin) {
      return res.status(403).json({ 
        error: 'Please verify your email before signing in',
        requiresVerification: true,
        email: user.email,
      });
    }

    // Auto-verify admin accounts if not already verified
    if (isAdmin && !user.isVerified) {
      user.isVerified = true;
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    // Ensure profile role is included
    const profileData = user.profile ? {
      id: user.profile._id.toString(),
      email: user.profile.email,
      fullName: user.profile.fullName,
      avatarUrl: user.profile.avatarUrl,
      role: user.profile.role || 'user', // Ensure role is always set
    } : null;

    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
      },
      profile: profileData,
      token,
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Error signing in' });
  }
});

// Request password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email }).populate('profile');
    if (!user) {
      // Don't reveal if user exists or not (security best practice)
      return res.json({
        message: 'If an account exists with this email, a password reset code has been sent.',
      });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({ 
        error: 'Your account has been deactivated. Please contact support.',
      });
    }

    // Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.passwordResetCode = resetCode;
    user.passwordResetExpiresAt = resetExpiresAt;
    await user.save();

    // Send reset code via email
    try {
      const emailResult = await sendPasswordResetCode(email, resetCode, user.profile?.fullName || 'User');
      // If email failed but code was logged, still return success
      if (!emailResult.success) {
        console.log('Email sending failed, but code has been logged to console');
      }
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
      // Continue even if email fails (code is logged in development)
      console.log('Password reset code has been logged to console due to email error');
    }

    res.json({
      message: 'If an account exists with this email, a password reset code has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Error processing password reset request' });
  }
});

// Verify password reset code
router.post('/verify-reset-code', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and reset code are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if code matches
    if (user.passwordResetCode !== code) {
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    // Check if code expired
    if (user.passwordResetExpiresAt && new Date() > user.passwordResetExpiresAt) {
      return res.status(400).json({ error: 'Reset code has expired' });
    }

    res.json({
      message: 'Reset code verified successfully',
    });
  } catch (error) {
    console.error('Verify reset code error:', error);
    res.status(500).json({ error: 'Error verifying reset code' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, reset code, and new password are required' });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ error: 'Password must contain at least one capital letter' });
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
      return res.status(400).json({ error: 'Password must contain at least one special symbol' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if code matches
    if (user.passwordResetCode !== code) {
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    // Check if code expired
    if (user.passwordResetExpiresAt && new Date() > user.passwordResetExpiresAt) {
      return res.status(400).json({ error: 'Reset code has expired' });
    }

    // Update password
    user.password = newPassword;
    user.passwordResetCode = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    res.json({
      message: 'Password reset successfully',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Error resetting password' });
  }
});

// Resend password reset code
router.post('/resend-reset-code', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email }).populate('profile');
    if (!user) {
      // Don't reveal if user exists or not
      return res.json({
        message: 'If an account exists with this email, a password reset code has been sent.',
      });
    }

    // Generate new reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.passwordResetCode = resetCode;
    user.passwordResetExpiresAt = resetExpiresAt;
    await user.save();

    // Send reset code via email
    try {
      await sendPasswordResetCode(email, resetCode, user.profile?.fullName || 'User');
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
    }

    res.json({
      message: 'If an account exists with this email, a password reset code has been sent.',
    });
  } catch (error) {
    console.error('Resend reset code error:', error);
    res.status(500).json({ error: 'Error resending reset code' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('profile');
    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
      },
      profile: user.profile ? {
        id: user.profile._id.toString(),
        email: user.profile.email,
        fullName: user.profile.fullName,
        avatarUrl: user.profile.avatarUrl,
        role: user.profile.role,
      } : null,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Error fetching user' });
  }
});

export default router;

