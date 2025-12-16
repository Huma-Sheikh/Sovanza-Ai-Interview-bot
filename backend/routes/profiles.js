import express from 'express';
import Profile from '../models/Profile.js';
import { authenticate } from '../middleware/auth.js';
import { getSubscriptionExpirationInfo } from '../utils/subscriptionExpiration.js';

const router = express.Router();

// Get profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findById(req.profile._id);
    
    // Add subscription expiration info
    const subscriptionInfo = await getSubscriptionExpirationInfo(req.profile._id);
    const profileData = profile.toObject();
    
    if (subscriptionInfo) {
      profileData.subscriptionInfo = subscriptionInfo;
    }
    
    res.json(profileData);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Error fetching profile' });
  }
});

// Get subscription expiration info
router.get('/me/subscription-info', authenticate, async (req, res) => {
  try {
    const subscriptionInfo = await getSubscriptionExpirationInfo(req.profile._id);
    if (!subscriptionInfo) {
      return res.status(404).json({ error: 'Subscription info not found' });
    }
    res.json(subscriptionInfo);
  } catch (error) {
    console.error('Get subscription info error:', error);
    res.status(500).json({ error: 'Error fetching subscription info' });
  }
});

// Update profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const updates = req.body;
    const profile = await Profile.findByIdAndUpdate(
      req.profile._id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Error updating profile' });
  }
});

export default router;

