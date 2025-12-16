import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    default: null,
  },
  type: {
    type: String,
    enum: ['suggestion', 'question', 'feedback', 'objection_handling', 'follow_up'],
    required: true,
  },
  suggestion: {
    type: String,
    required: true,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['used', 'not_used'],
    default: 'not_used',
  },
  usedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
aiUsageSchema.index({ userId: 1, createdAt: -1 });
aiUsageSchema.index({ sessionId: 1 });
aiUsageSchema.index({ status: 1 });
aiUsageSchema.index({ type: 1 });
aiUsageSchema.index({ priority: 1 });
aiUsageSchema.index({ createdAt: -1 });

export default mongoose.model('AIUsage', aiUsageSchema);

