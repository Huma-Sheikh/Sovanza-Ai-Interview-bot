import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
  },
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
  },
  planId: {
    type: String,
    required: true,
    // Removed enum restriction to support dynamic plan IDs (monthly, yearly, topups)
  },
  planName: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'usd',
  },
  credits: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['paid', 'pending', 'failed'],
    default: 'pending',
  },
  stripeInvoiceId: {
    type: String,
    default: null,
  },
  stripePaymentIntentId: {
    type: String,
    default: null,
  },
  // Add invoiceId field to satisfy old unique index (if it exists)
  // We'll use invoiceNumber as the value to ensure uniqueness
  invoiceId: {
    type: String,
    default: function() {
      // Use invoiceNumber if available, otherwise generate unique value
      return this.invoiceNumber || `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },
    unique: true,
    sparse: true, // Only index non-null values
  },
  paidAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Add indexes for fast queries
// Note: invoiceNumber already has an index from unique: true
invoiceSchema.index({ profileId: 1, createdAt: -1 });
invoiceSchema.index({ userId: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ createdAt: -1 });

// Add sparse unique index on invoiceId to handle old database indexes
// This allows multiple null values but ensures uniqueness for non-null values
invoiceSchema.index({ invoiceId: 1 }, { unique: true, sparse: true });

export default mongoose.model('Invoice', invoiceSchema);

