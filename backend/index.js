// Load environment variables FIRST, before any other imports
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import templateRoutes from './routes/templates.js';
import sessionRoutes from './routes/sessions.js';
import voiceRoutes from './routes/voice.js';
import feedbackRoutes from './routes/feedback.js';
import analyticsRoutes from './routes/analytics.js';
import billingRoutes from './routes/billing.js';
import webhookRoutes from './routes/webhook.js';
import adminRoutes from './routes/admin.js';
import aiUsageRoutes from './routes/aiUsage.js';
import notificationRoutes from './routes/notifications.js';
import { checkAndExpireSubscriptions } from './utils/subscriptionExpiration.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow localhost for development
    if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    
    // Allow production domains (add your production frontend URL here)
    const allowedOrigins = [
      'https://interviewrep-backend-64tjy.ondigitalocean.app',
      'http://138.197.135.48', // Frontend server IP
      'https://138.197.135.48', // Frontend server IP (if using HTTPS)
      'https://app.interviewrep.com', // Production frontend domain
      'http://app.interviewrep.com', // HTTP version (for testing)
      'https://login.interviewrep.com', // Previous frontend domain (keep for backward compatibility)
      'http://login.interviewrep.com', // HTTP version (for testing)
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    
    // Check if origin matches any allowed origin (exact match or starts with)
    if (allowedOrigins.some(allowed => origin === allowed || origin.startsWith(allowed))) {
      return callback(null, true);
    }
    
    // Allow all origins in development
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
// Webhook route must be before express.json() to receive raw body
app.use('/api/webhook', webhookRoutes);
// Increase body parser limit to handle large file uploads (50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/interviewrep';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai-usage', aiUsageRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoints (must be before routes to avoid auth middleware)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Root endpoint for health checks
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'InterviewRep API Server' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Check for expired subscriptions on startup
  checkAndExpireSubscriptions().then(result => {
    if (result.success) {
      console.log(`Subscription expiration check completed. Processed ${result.processed} expired subscriptions.`);
    }
  });

  // Check for expired subscriptions every hour
  setInterval(() => {
    checkAndExpireSubscriptions().then(result => {
      if (result.success && result.processed > 0) {
        console.log(`Subscription expiration check: Processed ${result.processed} expired subscriptions.`);
      }
    });
  }, 60 * 60 * 1000); // Every hour
});

