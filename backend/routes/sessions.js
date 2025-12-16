import express from 'express';
import InterviewSession from '../models/InterviewSession.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all sessions for user
router.get('/', authenticate, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.profile._id })
      .populate('templateId', 'title')
      .sort({ startedAt: -1 });
    
    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Error fetching sessions' });
  }
});

// Get single session
router.get('/:id', authenticate, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.id,
      userId: req.profile._id,
    }).populate('templateId', 'title');
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Error fetching session' });
  }
});

// Create session
router.post('/', authenticate, async (req, res) => {
  try {
    const session = new InterviewSession({
      ...req.body,
      userId: req.profile._id,
      startedAt: new Date(),
    });
    await session.save();
    
    const populatedSession = await InterviewSession.findById(session._id)
      .populate('templateId', 'title');
    
    res.status(201).json(populatedSession);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Error creating session' });
  }
});

// Update session
router.put('/:id', authenticate, async (req, res) => {
  try {
    const session = await InterviewSession.findOneAndUpdate(
      { _id: req.params.id, userId: req.profile._id },
      req.body,
      { new: true }
    ).populate('templateId', 'title');
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.json(session);
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ error: 'Error updating session' });
  }
});

export default router;

