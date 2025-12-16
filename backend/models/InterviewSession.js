import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewTemplate',
    default: null,
  },
  mode: {
    type: String,
    enum: ['practice', 'interview'],
    required: true,
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'abandoned'],
    default: 'in_progress',
  },
  transcript: {
    type: [{
      role: String,
      content: String,
      timestamp: Date,
    }],
    default: [],
  },
  audioUrl: {
    type: String,
    default: null,
  },
  durationSeconds: {
    type: Number,
    default: 0,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Add indexes for fast queries
interviewSessionSchema.index({ userId: 1, createdAt: -1 });
interviewSessionSchema.index({ status: 1 });
interviewSessionSchema.index({ mode: 1 });
interviewSessionSchema.index({ templateId: 1 });
interviewSessionSchema.index({ createdAt: -1 });

export default mongoose.model('InterviewSession', interviewSessionSchema);

