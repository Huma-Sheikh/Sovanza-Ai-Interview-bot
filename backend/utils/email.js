import nodemailer from 'nodemailer';

// Create transporter (using Gmail as example, you can configure with your email service)
const createTransporter = () => {
  // For development, you can use a test account or configure with your SMTP settings
  // For production, use environment variables for email credentials
  const emailUser = process.env.EMAIL_USER || process.env.SMTP_USER;
  const emailPass = process.env.EMAIL_PASSWORD || process.env.SMTP_PASS || process.env.EMAIL_PASS;
  
  // If no credentials, return null (will be handled by caller)
  if (!emailUser || !emailPass) {
    return null;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  return transporter;
};

/**
 * Send verification code email
 * @param {string} email - Recipient email
 * @param {string} code - Verification code
 * @param {string} fullName - User's full name
 */
export async function sendVerificationCode(email, code, fullName) {
  try {
    // If no email credentials are configured, log the code instead
    if (!process.env.EMAIL_USER && !process.env.SMTP_USER) {
      console.log('='.repeat(50));
      console.log('EMAIL VERIFICATION CODE (Development Mode)');
      console.log('='.repeat(50));
      console.log(`To: ${email}`);
      console.log(`Verification Code: ${code}`);
      console.log('='.repeat(50));
      return { success: true, message: 'Code logged to console (development mode)' };
    }

    const transporter = createTransporter();
    
    // If transporter creation failed (no credentials), fall back to console logging
    if (!transporter) {
      console.log('='.repeat(50));
      console.log('EMAIL VERIFICATION CODE (No email credentials configured)');
      console.log('='.repeat(50));
      console.log(`To: ${email}`);
      console.log(`Verification Code: ${code}`);
      console.log('='.repeat(50));
      return { success: true, message: 'Code logged to console (no email credentials)' };
    }

    const mailOptions = {
      from: `"InterviewRep" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
      to: email,
      subject: 'Verify Your InterviewRep Account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .code { background: #fff; border: 2px dashed #667eea; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; margin: 20px 0; border-radius: 5px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to InterviewRep!</h1>
            </div>
            <div class="content">
              <p>Hi ${fullName},</p>
              <p>Thank you for signing up! Please use the verification code below to activate your account:</p>
              <div class="code">${code}</div>
              <p>This code will expire in 15 minutes.</p>
              <p>If you didn't create an account, please ignore this email.</p>
              <div class="footer">
                <p>© ${new Date().getFullYear()} InterviewRep. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to InterviewRep!
        
        Hi ${fullName},
        
        Thank you for signing up! Please use the verification code below to activate your account:
        
        ${code}
        
        This code will expire in 15 minutes.
        
        If you didn't create an account, please ignore this email.
        
        © ${new Date().getFullYear()} InterviewRep. All rights reserved.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending verification email:', error);
    // In development, still log the code even if email fails
    console.log('='.repeat(50));
    console.log('EMAIL VERIFICATION CODE (Email sending failed)');
    console.log('='.repeat(50));
    console.log(`To: ${email}`);
    console.log(`Verification Code: ${code}`);
    console.log('='.repeat(50));
    // Don't throw error - allow signup to continue even if email fails
    // The code is still valid and can be used
    return { success: false, error: error.message, message: 'Code logged to console (email sending failed)' };
  }
}

/**
 * Send password reset code email
 * @param {string} email - Recipient email
 * @param {string} code - Password reset code
 * @param {string} fullName - User's full name
 */
export async function sendPasswordResetCode(email, code, fullName) {
  try {
    // If no email credentials are configured, log the code instead
    if (!process.env.EMAIL_USER && !process.env.SMTP_USER) {
      console.log('='.repeat(50));
      console.log('PASSWORD RESET CODE (Development Mode)');
      console.log('='.repeat(50));
      console.log(`To: ${email}`);
      console.log(`Reset Code: ${code}`);
      console.log('='.repeat(50));
      return { success: true, message: 'Code logged to console (development mode)' };
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"InterviewRep" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
      to: email,
      subject: 'Reset Your InterviewRep Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .code { background: #fff; border: 2px dashed #667eea; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; margin: 20px 0; border-radius: 5px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <p>Hi ${fullName},</p>
              <p>We received a request to reset your password. Use the code below to reset it:</p>
              <div class="code">${code}</div>
              <p>This code will expire in 15 minutes.</p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong> If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} InterviewRep. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request
        
        Hi ${fullName},
        
        We received a request to reset your password. Use the code below to reset it:
        
        ${code}
        
        This code will expire in 15 minutes.
        
        ⚠️ Security Notice: If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
        
        © ${new Date().getFullYear()} InterviewRep. All rights reserved.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Password reset email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    // In development, still log the code even if email fails
    console.log('='.repeat(50));
    console.log('PASSWORD RESET CODE (Email sending failed - using console fallback)');
    console.log('='.repeat(50));
    console.log(`To: ${email}`);
    console.log(`Reset Code: ${code}`);
    console.log('='.repeat(50));
    console.log('NOTE: Email authentication failed. Please check your EMAIL_USER and EMAIL_PASSWORD environment variables.');
    console.log('For Namecheap PrivateEmail, ensure you are using the correct credentials.');
    console.log('='.repeat(50));
    
    // Don't throw error - allow the flow to continue with console logging
    // The code is still valid and can be used
    return { success: true, message: 'Code logged to console (email sending failed)' };
  }
}

