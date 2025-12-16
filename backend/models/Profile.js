import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  avatarUrl: {
    type: String,
    default: null,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  resume: {
    type: String,
    default: '',
  },
  resumes: [{
    id: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      required: true,
    },
    fileData: {
      type: String, // Base64 encoded file data
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    extractedText: {
      type: String,
      default: '',
    },
    resumeRole: {
      type: String,
      default: '',
    },
  }],
  selectedResumeId: {
    type: String,
    default: null,
  },
  jobDescription: {
    type: String,
    default: '',
  },
  resumeRole: {
    type: String,
    default: '',
  },
  credits: {
    type: Number,
    default: 10, // Free trial: 10 credits
  },
  subscriptionPlan: {
    type: String,
    default: 'free',
  },
  subscriptionGrantedBy: {
    type: String,
    enum: ['user', 'admin', null],
    default: null, // null = free plan, 'user' = user paid, 'admin' = admin granted
  },
  stripeCustomerId: {
    type: String,
    default: null,
  },
  stripeSubscriptionId: {
    type: String,
    default: null,
  },
  subscriptionExpiresAt: {
    type: Date,
    default: null,
  },
  subscriptionCredits: {
    type: Number,
    default: 0, // Credits that came with the subscription (will be removed on expiration)
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Add indexes for fast queries
// Note: email and userId already have indexes from unique: true
profileSchema.index({ role: 1 });
profileSchema.index({ subscriptionPlan: 1 });
profileSchema.index({ createdAt: -1 });
profileSchema.index({ credits: 1 });

export default mongoose.model('Profile', profileSchema);

