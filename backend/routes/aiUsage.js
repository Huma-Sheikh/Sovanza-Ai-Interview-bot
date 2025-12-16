import express from 'express';
import { authenticate } from '../middleware/auth.js';
import AIUsage from '../models/AIUsage.js';

const router = express.Router();

// Track AI usage (when spacebar is pressed) - accessible to all authenticated users
router.post('/track', authenticate, async (req, res) => {
  try {
    const { sessionId, type, suggestion, confidence, priority } = req.body;

    const aiUsage = new AIUsage({
      userId: req.profile._id,
      sessionId: sessionId || null,
      type: type || 'suggestion',
      suggestion: suggestion || '',
      confidence: confidence || 0,
      priority: priority || 'medium',
      status: 'not_used',
    });

    await aiUsage.save();
    res.status(201).json(aiUsage);
  } catch (error) {
    console.error('Error tracking AI usage:', error);
    res.status(500).json({ error: 'Failed to track AI usage' });
  }
});

// Mark AI usage as used
router.put('/:id/used', authenticate, async (req, res) => {
  try {
    const aiUsage = await AIUsage.findOne({
      _id: req.params.id,
      userId: req.profile._id,
    });

    if (!aiUsage) {
      return res.status(404).json({ error: 'AI usage record not found' });
    }

    aiUsage.status = 'used';
    aiUsage.usedAt = new Date();
    await aiUsage.save();

    res.json(aiUsage);
  } catch (error) {
    console.error('Error updating AI usage:', error);
    res.status(500).json({ error: 'Failed to update AI usage' });
  }
});

export default router;

