import mongoose from 'mongoose';

const userAnalyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
    unique: true,
  },
  totalSessions: {
    type: Number,
    default: 0,
  },
  totalDurationMinutes: {
    type: Number,
    default: 0,
  },
  averageScore: {
    type: Number,
    default: null,
  },
  completedSessions: {
    type: Number,
    default: 0,
  },
  lastSessionAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

export default mongoose.model('UserAnalytics', userAnalyticsSchema);

