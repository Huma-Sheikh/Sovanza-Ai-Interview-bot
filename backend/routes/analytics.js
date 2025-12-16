import express from 'express';
import UserAnalytics from '../models/UserAnalytics.js';
import InterviewSession from '../models/InterviewSession.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import Profile from '../models/Profile.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get user analytics
router.get('/me', authenticate, async (req, res) => {
  try {
    let analytics = await UserAnalytics.findOne({ userId: req.profile._id });
    
    if (!analytics) {
      analytics = new UserAnalytics({ userId: req.profile._id });
      await analytics.save();
    }
    
    res.json(analytics);
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Error fetching analytics' });
  }
});

// Update analytics
router.put('/me', authenticate, async (req, res) => {
  try {
    const analytics = await UserAnalytics.findOneAndUpdate(
      { userId: req.profile._id },
      { ...req.body, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    
    res.json(analytics);
  } catch (error) {
    console.error('Update analytics error:', error);
    res.status(500).json({ error: 'Error updating analytics' });
  }
});

// Get admin stats
router.get('/admin/stats', authenticate, isAdmin, async (req, res) => {
  try {
    const totalUsers = await Profile.countDocuments();
    const totalSessions = await InterviewSession.countDocuments();
    const activeTemplates = await InterviewTemplate.countDocuments({ isActive: true });
    
    res.json({
      totalUsers,
      totalSessions,
      activeTemplates,
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Error fetching stats' });
  }
});

export default router;

