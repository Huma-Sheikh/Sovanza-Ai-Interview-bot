import mongoose from 'mongoose';

const sessionFeedbackSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
  },
  overallScore: {
    type: Number,
    min: 0,
    max: 10,
    default: null,
  },
  communicationScore: {
    type: Number,
    min: 0,
    max: 10,
    default: null,
  },
  knowledgeScore: {
    type: Number,
    min: 0,
    max: 10,
    default: null,
  },
  fluencyScore: {
    type: Number,
    min: 0,
    max: 10,
    default: null,
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 10,
    default: null,
  },
  strengths: {
    type: [String],
    default: [],
  },
  improvements: {
    type: [String],
    default: [],
  },
  detailedFeedback: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

export default mongoose.model('SessionFeedback', sessionFeedbackSchema);

