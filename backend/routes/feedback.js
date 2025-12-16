import express from 'express';
import SessionFeedback from '../models/SessionFeedback.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get feedback for session
router.get('/session/:sessionId', authenticate, async (req, res) => {
  try {
    const feedback = await SessionFeedback.find({
      sessionId: req.params.sessionId,
      userId: req.profile._id,
    });
    
    res.json(feedback);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Error fetching feedback' });
  }
});

// Create feedback
router.post('/', authenticate, async (req, res) => {
  try {
    const feedback = new SessionFeedback({
      ...req.body,
      userId: req.profile._id,
    });
    await feedback.save();
    res.status(201).json(feedback);
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ error: 'Error creating feedback' });
  }
});

export default router;

