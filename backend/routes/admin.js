import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import Invoice from '../models/Invoice.js';
import InterviewSession from '../models/InterviewSession.js';
import UserAnalytics from '../models/UserAnalytics.js';
import SessionFeedback from '../models/SessionFeedback.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import AIUsage from '../models/AIUsage.js';
import { createNotification } from '../utils/notifications.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

// Get all users with their details (optimized with pagination)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      Profile.find({})
        .select('-resumes -resume -jobDescription')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(), // Use lean() for faster queries
      Profile.countDocuments({}),
    ]);
    
    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get single user details
router.get('/users/:id', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id)
      .populate('userId', 'email createdAt');
    
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user sessions
    const sessions = await InterviewSession.find({ userId: profile._id })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get user analytics
    const analytics = await UserAnalytics.findOne({ userId: profile._id });

    // Get user invoices
    const invoices = await Invoice.find({ profileId: profile._id })
      .sort({ createdAt: -1 });

    res.json({
      profile,
      sessions,
      analytics,
      invoices,
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({ error: 'Failed to fetch user details' });
  }
});

// Update user credits
router.put('/users/:id/credits', async (req, res) => {
  try {
    const { credits } = req.body;
    
    if (typeof credits !== 'number' || credits < 0) {
      return res.status(400).json({ error: 'Invalid credits value' });
    }

    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { credits },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Error updating credits:', error);
    res.status(500).json({ error: 'Failed to update credits' });
  }
});

// Helper function to get plan credits
function getPlanCredits(planId) {
  const planCreditsMap = {
    'starter-monthly': 80,
    'pro-monthly': 200,
    'elite-monthly': 400,
    'starter-yearly': 1200,
    'pro-yearly': 2400,
    'elite-yearly': 4800,
    'topup-50': 50,
    'topup-120': 120,
    'topup-300': 300,
    'topup-900': 900,
    'free': 0,
  };
  return planCreditsMap[planId] || 0;
}

// Update user subscription
router.put('/users/:id/subscription', async (req, res) => {
  try {
    const { subscriptionPlan, isAdminGranted, addCredits } = req.body;
    
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updateData = {
      subscriptionPlan: subscriptionPlan || 'free',
    };

    // If admin is granting the plan for free
    if (isAdminGranted === true) {
      updateData.subscriptionGrantedBy = 'admin';
      
      // If addCredits is true, add the plan's credits to user
      if (addCredits === true && subscriptionPlan !== 'free') {
        const creditsToAdd = getPlanCredits(subscriptionPlan);
        if (creditsToAdd > 0) {
          updateData.credits = (profile.credits || 0) + creditsToAdd;
          
          // Create notification for admin-granted credits
          try {
            await createNotification({
              userId: profile._id,
              type: 'credit',
              title: 'Credits Added',
              message: `${creditsToAdd} credits have been added to your account by an administrator.`,
              link: '/billing',
              metadata: {
                credits: creditsToAdd,
                planId: subscriptionPlan,
              },
            });
          } catch (notifError) {
            console.error('Error creating notification:', notifError);
          }
        }
      }

      // Create notification for admin-granted subscription
      try {
        await createNotification({
          userId: profile._id,
          type: 'subscription',
          title: 'Subscription Updated',
          message: `Your subscription has been updated to ${subscriptionPlan} by an administrator.`,
          link: '/billing',
          metadata: {
            planId: subscriptionPlan,
            isAdminGranted: true,
          },
        });
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
      }
    } else if (subscriptionPlan === 'free') {
      updateData.subscriptionGrantedBy = null;
    } else {
      // User will pay for it (normal flow)
      updateData.subscriptionGrantedBy = 'user';
    }

    const updatedProfile = await Profile.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ error: 'Failed to update subscription' });
  }
});

// Update user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    
    const validRoles = ['user', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// Deactivate user
router.put('/users/:id/deactivate', async (req, res) => {
  try {
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Also deactivate the associated User account
    await User.findByIdAndUpdate(profile.userId, { isActive: false });

    res.json({ message: 'User deactivated successfully', profile });
  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
});

// Activate user
router.put('/users/:id/activate', async (req, res) => {
  try {
    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Also activate the associated User account
    await User.findByIdAndUpdate(profile.userId, { isActive: true });

    res.json({ message: 'User activated successfully', profile });
  } catch (error) {
    console.error('Error activating user:', error);
    res.status(500).json({ error: 'Failed to activate user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete associated User account
    await User.findByIdAndDelete(profile.userId);

    // Delete profile (this will cascade delete related data if configured)
    await Profile.findByIdAndDelete(req.params.id);

    // Optionally delete related data
    // await InterviewSession.deleteMany({ userId: profile.userId });
    // await UserAnalytics.deleteMany({ userId: profile._id });
    // await Invoice.deleteMany({ profileId: profile._id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Create invoice for user
router.post('/invoices', async (req, res) => {
  try {
    const { userId, planId, planName, amount, credits } = req.body;

    if (!userId || !planId || !planName || !amount || !credits) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const profile = await Profile.findById(userId);
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const invoice = new Invoice({
      userId: profile.userId,
      profileId: profile._id,
      invoiceNumber,
      planId,
      planName,
      amount,
      credits,
      status: 'pending',
      invoiceId: invoiceNumber, // Use invoiceNumber as unique invoiceId
    });

    await invoice.save();

    // Populate profileId for response
    await invoice.populate('profileId', 'email fullName');

    // Create notification for the user
    try {
      await createNotification({
        userId: profile._id,
        type: 'invoice',
        title: 'New Invoice Created',
        message: `Invoice ${invoice.invoiceNumber} for ${planName} - $${amount.toFixed(2)} has been created.`,
        link: '/invoices',
        metadata: {
          invoiceId: invoice._id.toString(),
          invoiceNumber: invoice.invoiceNumber,
          amount,
          planName,
        },
      });
    } catch (notifError) {
      console.error('Error creating notification:', notifError);
      // Don't fail the invoice creation if notification fails
    }

    res.status(201).json(invoice);
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Get all invoices (optimized with pagination)
router.get('/invoices', async (req, res) => {
  try {
    const { status, userId } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (status) query.status = status;
    if (userId) query.profileId = userId;

    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate('profileId', 'email fullName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Invoice.countDocuments(query),
    ]);

    res.json({
      invoices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Update invoice status
router.put('/invoices/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['paid', 'pending', 'failed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const updateData = { status };
    if (status === 'paid') {
      updateData.paidAt = new Date();
      
      // Add credits to user when invoice is marked as paid
      const profile = await Profile.findById(invoice.profileId);
      if (profile) {
        profile.credits = (profile.credits || 0) + invoice.credits;
        await profile.save();

        // Create payment notification
        try {
          await createNotification({
            userId: profile._id,
            type: 'payment',
            title: 'Payment Successful',
            message: `Your payment of $${invoice.amount.toFixed(2)} for ${invoice.planName} has been processed. ${invoice.credits} credits have been added to your account.`,
            link: '/invoices',
            metadata: {
              invoiceId: invoice._id.toString(),
              invoiceNumber: invoice.invoiceNumber,
              amount: invoice.amount,
              credits: invoice.credits,
            },
          });
        } catch (notifError) {
          console.error('Error creating payment notification:', notifError);
        }
      }
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('profileId', 'email fullName');

    if (!updatedInvoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Create notification for status change (if not paid, as paid already has notification)
    if (status !== 'paid') {
      try {
        const profile = await Profile.findById(updatedInvoice.profileId);
        if (profile) {
          await createNotification({
            userId: profile._id,
            type: 'invoice',
            title: `Invoice ${status === 'pending' ? 'Pending' : 'Failed'}`,
            message: `Invoice ${updatedInvoice.invoiceNumber} status has been updated to ${status}.`,
            link: '/invoices',
            metadata: {
              invoiceId: updatedInvoice._id.toString(),
              invoiceNumber: updatedInvoice.invoiceNumber,
              status,
            },
          });
        }
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
      }
    }

    res.json(updatedInvoice);
  } catch (error) {
    console.error('Error updating invoice status:', error);
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

// Delete invoice
router.delete('/invoices/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Error deleting invoice:', error);
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

// Get admin analytics dashboard (optimized with parallel queries)
router.get('/analytics', async (req, res) => {
  try {
    // Use parallel queries for better performance
    const [
      totalUsers,
      totalSessions,
      activeTemplates,
      usersByPlan,
      totalCredits,
      invoiceStats,
      sessionsByStatus,
      recentSessions,
      recentInvoices,
      newUsersLast30Days,
    ] = await Promise.all([
      Profile.countDocuments(),
      InterviewSession.countDocuments(),
      InterviewTemplate.countDocuments({ isActive: true }),
      Profile.aggregate([
        {
          $group: {
            _id: '$subscriptionPlan',
            count: { $sum: 1 },
          },
        },
      ]),
      Profile.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$credits' },
          },
        },
      ]),
      Invoice.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
          },
        },
      ]),
      InterviewSession.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      InterviewSession.find({})
        .populate('userId', 'email')
        .select('userId createdAt status')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Invoice.find({})
        .populate('profileId', 'email fullName')
        .select('invoiceNumber profileId planName amount status createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      (async () => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return Profile.countDocuments({
          createdAt: { $gte: thirtyDaysAgo },
        });
      })(),
    ]);

    res.json({
      overview: {
        totalUsers,
        totalSessions,
        activeTemplates,
        newUsersLast30Days,
        totalCredits: totalCredits[0]?.total || 0,
      },
      usersByPlan,
      invoiceStats,
      sessionsByStatus,
      recentSessions,
      recentInvoices,
    });
  } catch (error) {
    console.error('Error fetching admin analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get all sessions (meetings) - optimized with pagination
router.get('/sessions', async (req, res) => {
  try {
    const { status, userId, mode } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (status) query.status = status;
    if (userId) query.userId = userId;
    if (mode) query.mode = mode;

    const [sessions, total] = await Promise.all([
      InterviewSession.find(query)
        .populate('userId', 'email fullName')
        .populate('templateId', 'title category')
        .select('-transcript') // Exclude large transcript data for list view
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      InterviewSession.countDocuments(query),
    ]);

    res.json({
      sessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Get session statistics
router.get('/sessions/stats', async (req, res) => {
  try {
    const totalSessions = await InterviewSession.countDocuments();
    const completedSessions = await InterviewSession.countDocuments({ status: 'completed' });
    const activeSessions = await InterviewSession.countDocuments({ status: 'in_progress' });
    
    const totalDuration = await InterviewSession.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$durationSeconds' },
        },
      },
    ]);

    const sessionsByMode = await InterviewSession.aggregate([
      {
        $group: {
          _id: '$mode',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalSessions,
      completedSessions,
      activeSessions,
      totalDurationMinutes: Math.floor((totalDuration[0]?.total || 0) / 60),
      sessionsByMode,
    });
  } catch (error) {
    console.error('Error fetching session stats:', error);
    res.status(500).json({ error: 'Failed to fetch session statistics' });
  }
});

// Get all subscriptions (optimized)
router.get('/subscriptions', async (req, res) => {
  try {
    const { plan, status } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (plan && plan !== 'all') query.subscriptionPlan = plan;
    
    const [profiles, total] = await Promise.all([
      Profile.find(query)
        .select('email fullName subscriptionPlan credits stripeSubscriptionId createdAt userId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Profile.countDocuments(query),
    ]);

    // Map to subscription format
    const subscriptions = profiles.map(profile => ({
      _id: profile._id,
      userId: profile.userId,
      user: {
        email: profile.email,
        fullName: profile.fullName,
      },
      plan: profile.subscriptionPlan,
      status: profile.stripeSubscriptionId ? 'active' : (profile.subscriptionPlan === 'free' ? 'active' : 'inactive'),
      credits: profile.credits,
      createdAt: profile.createdAt,
    }));

    res.json({
      subscriptions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ error: 'Failed to fetch subscriptions' });
  }
});

// Get AI usage statistics
router.get('/ai-usage/stats', async (req, res) => {
  try {
    const totalSuggestions = await AIUsage.countDocuments();
    const usedSuggestions = await AIUsage.countDocuments({ status: 'used' });
    const usageRate = totalSuggestions > 0 ? ((usedSuggestions / totalSuggestions) * 100).toFixed(1) : 0;
    
    // Recent 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentSuggestions = await AIUsage.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    res.json({
      totalSuggestions,
      usedSuggestions,
      usageRate: parseFloat(usageRate),
      recentSuggestions,
    });
  } catch (error) {
    console.error('Error fetching AI usage stats:', error);
    res.status(500).json({ error: 'Failed to fetch AI usage statistics' });
  }
});

// Get all AI usage records (optimized with pagination)
router.get('/ai-usage', async (req, res) => {
  try {
    const { userId, type, status, priority } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (userId) query.userId = userId;
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;
    if (priority && priority !== 'all') query.priority = priority;

    const [aiUsage, total] = await Promise.all([
      AIUsage.find(query)
        .populate('userId', 'email fullName')
        .populate('sessionId', 'mode status')
        .select('type suggestion confidence priority status createdAt userId sessionId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AIUsage.countDocuments(query),
    ]);

    res.json({
      aiUsage,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching AI usage:', error);
    res.status(500).json({ error: 'Failed to fetch AI usage' });
  }
});

// Track AI usage (when spacebar is pressed) - accessible to all authenticated users
router.post('/ai-usage/track', authenticate, async (req, res) => {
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
router.put('/ai-usage/:id/used', authenticate, async (req, res) => {
  try {
    const aiUsage = await AIUsage.findByIdAndUpdate(
      req.params.id,
      { status: 'used', usedAt: new Date() },
      { new: true }
    );

    if (!aiUsage) {
      return res.status(404).json({ error: 'AI usage record not found' });
    }

    res.json(aiUsage);
  } catch (error) {
    console.error('Error updating AI usage:', error);
    res.status(500).json({ error: 'Failed to update AI usage' });
  }
});

export default router;

