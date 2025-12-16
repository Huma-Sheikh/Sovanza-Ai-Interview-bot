import express from 'express';
import InterviewTemplate from '../models/InterviewTemplate.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all active templates (public)
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, difficulty, isActive } = req.query;
    const query = {};
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    } else {
      query.isActive = true;
    }
    
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;

    const templates = await InterviewTemplate.find(query)
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });
    
    res.json(templates);
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Error fetching templates' });
  }
});

// Get single template
router.get('/:id', authenticate, async (req, res) => {
  try {
    const template = await InterviewTemplate.findById(req.params.id)
      .populate('createdBy', 'fullName email');
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Error fetching template' });
  }
});

// Create template (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const template = new InterviewTemplate({
      ...req.body,
      createdBy: req.profile._id,
    });
    await template.save();
    res.status(201).json(template);
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ error: 'Error creating template' });
  }
});

// Update template (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const template = await InterviewTemplate.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json(template);
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ error: 'Error updating template' });
  }
});

// Delete template (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const template = await InterviewTemplate.findByIdAndDelete(req.params.id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json({ message: 'Template deleted' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Error deleting template' });
  }
});

export default router;

