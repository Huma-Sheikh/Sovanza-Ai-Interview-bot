import express from 'express';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import { authenticate } from '../middleware/auth.js';
import Profile from '../models/Profile.js';
import Invoice from '../models/Invoice.js';

// Load environment variables
dotenv.config();

const router = express.Router();

// Initialize Stripe (only if key is provided)
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2024-11-20.acacia',
}) : null;

// Log Stripe initialization status (for debugging)
if (!stripe) {
  console.warn('⚠️  Stripe is not configured. STRIPE_SECRET_KEY is missing or invalid.');
} else {
  console.log('✅ Stripe initialized successfully');
  console.log('Stripe key starts with:', stripeSecretKey.substring(0, 7) + '...');
}

// Plan configurations
// Monthly Subscriptions
const MONTHLY_PLANS = {
  'starter-monthly': {
    name: 'Starter Monthly',
    price: 8.99,
    credits: 80, // minutes
    interval: 'month',
    description: '80 minutes',
    priceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID || '',
  },
  'pro-monthly': {
    name: 'Pro Monthly',
    price: 14.99,
    credits: 200, // minutes
    interval: 'month',
    description: '200 minutes',
    priceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || '',
  },
  'elite-monthly': {
    name: 'Elite Monthly',
    price: 21.99,
    credits: 400, // minutes
    interval: 'month',
    description: '400 minutes',
    priceId: process.env.STRIPE_ELITE_MONTHLY_PRICE_ID || '',
  },
};

// Yearly Subscriptions
const YEARLY_PLANS = {
  'starter-yearly': {
    name: 'Starter Yearly',
    price: 79,
    credits: 1200, // minutes per year
    interval: 'year',
    description: '1200 minutes',
    priceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID || '',
  },
  'pro-yearly': {
    name: 'Pro Yearly',
    price: 129,
    credits: 2400, // minutes per year
    interval: 'year',
    description: '2400 minutes',
    priceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID || '',
  },
  'elite-yearly': {
    name: 'Elite Yearly',
    price: 179,
    credits: 4800, // minutes per year
    interval: 'year',
    description: '4800 minutes',
    priceId: process.env.STRIPE_ELITE_YEARLY_PRICE_ID || '',
  },
};

// Pay-as-you-go Top-ups
const TOPUP_PLANS = {
  'topup-50': {
    name: 'Top Up 50',
    price: 5,
    credits: 50, // minutes
    interval: null, // one-time
    description: '50 extra minutes',
    priceId: process.env.STRIPE_TOPUP_50_PRICE_ID || '',
  },
  'topup-120': {
    name: 'Top Up 120',
    price: 10,
    credits: 120, // minutes
    interval: null, // one-time
    description: '120 extra minutes',
    priceId: process.env.STRIPE_TOPUP_120_PRICE_ID || '',
  },
  'topup-300': {
    name: 'Top Up 300',
    price: 20,
    credits: 300, // minutes
    interval: null, // one-time
    description: '300 extra minutes',
    priceId: process.env.STRIPE_TOPUP_300_PRICE_ID || '',
  },
  'topup-900': {
    name: 'Top Up 900',
    price: 50,
    credits: 900, // minutes
    interval: null, // one-time
    description: '900 extra minutes',
    priceId: process.env.STRIPE_TOPUP_900_PRICE_ID || '',
  },
};

// Combined plans object for easy lookup
const PLANS = {
  ...MONTHLY_PLANS,
  ...YEARLY_PLANS,
  ...TOPUP_PLANS,
};

// Create checkout session
router.post('/checkout', authenticate, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured. Please set STRIPE_SECRET_KEY in environment variables.' });
    }

    const { planId } = req.body;

    if (!planId || !PLANS[planId]) {
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    const plan = PLANS[planId];
    const profile = await Profile.findById(req.profile._id);

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Create or get Stripe customer
    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      if (!stripe) {
        return res.status(503).json({ error: 'Stripe is not configured' });
      }
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.fullName,
        metadata: {
          userId: req.user._id.toString(),
          profileId: profile._id.toString(),
        },
      });
      customerId = customer.id;
      profile.stripeCustomerId = customerId;
      await profile.save();
    }

    // Create checkout session
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured' });
    }

    // Determine if this is a subscription (recurring) or one-time payment
    const isSubscription = plan.interval !== null;
    const mode = isSubscription ? 'subscription' : 'payment';

    // Build line items
    const lineItems = [];
    
    if (plan.priceId) {
      // Use existing Stripe Price ID if available
      lineItems.push({
        price: plan.priceId,
        quantity: 1,
      });
    } else {
      // Create price_data on the fly
      if (isSubscription) {
        // Recurring subscription
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
              description: plan.description || `${plan.credits} minutes included`,
            },
            unit_amount: Math.round(plan.price * 100), // Convert to cents
            recurring: {
              interval: plan.interval, // 'month' or 'year'
            },
          },
          quantity: 1,
        });
      } else {
        // One-time payment
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
              description: plan.description || `${plan.credits} extra minutes`,
            },
            unit_amount: Math.round(plan.price * 100), // Convert to cents
          },
          quantity: 1,
        });
      }
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: mode,
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/billing?success=true`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/billing?canceled=true`,
      metadata: {
        planId,
        profileId: profile._id.toString(),
        userId: req.user._id.toString(),
        planType: isSubscription ? 'subscription' : 'topup',
      },
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});


// Create payment intent for inline payment
router.post('/create-payment-intent', authenticate, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured. Please set STRIPE_SECRET_KEY in environment variables.' });
    }

    const { planId, amount } = req.body;
    console.log('Payment intent request:', { planId, amount, userId: req.user?._id });

    if (!planId || !PLANS[planId]) {
      console.error('Invalid plan ID:', planId);
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    const plan = PLANS[planId];
    const profile = await Profile.findById(req.profile._id);

    if (!profile) {
      console.error('Profile not found for profileId:', req.profile._id);
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Create or get Stripe customer
    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      // Create new customer
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.fullName,
        metadata: {
          userId: req.user._id.toString(),
          profileId: profile._id.toString(),
        },
      });
      customerId = customer.id;
      profile.stripeCustomerId = customerId;
      await profile.save();
      console.log('Created new Stripe customer:', customerId);
    } else {
      // Verify customer exists and is accessible with current key
      try {
        await stripe.customers.retrieve(customerId);
        console.log('Using existing Stripe customer:', customerId);
      } catch (error) {
        // Customer doesn't exist or is in wrong mode - create a new one
        console.warn('Existing customer not accessible, creating new one. Error:', error.message);
        const customer = await stripe.customers.create({
          email: profile.email,
          name: profile.fullName,
          metadata: {
            userId: req.user._id.toString(),
            profileId: profile._id.toString(),
          },
        });
        customerId = customer.id;
        profile.stripeCustomerId = customerId;
        await profile.save();
        console.log('Created new Stripe customer (replaced invalid one):', customerId);
      }
    }

    // Create payment intent
    const paymentAmount = amount || Math.round(plan.price * 100);
    console.log('Creating Stripe payment intent:', { amount: paymentAmount, customerId, planId });
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: paymentAmount,
      currency: 'usd',
      customer: customerId,
      metadata: {
        planId,
        profileId: profile._id.toString(),
        userId: req.user._id.toString(),
        planType: plan.interval ? 'subscription' : 'topup',
      },
      // For subscriptions, we'll handle them differently
      // For now, this handles one-time payments
    });
    
    console.log('Payment intent created successfully:', paymentIntent.id);

    res.json({
      clientSecret: paymentIntent.client_secret,
      planId: planId,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Payment intent error:', error);
    console.error('Error details:', {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack,
    });
    res.status(500).json({ 
      error: 'Failed to create payment intent',
      details: error.message || 'Unknown error'
    });
  }
});

// Verify and process payment manually (for when webhook doesn't fire)
router.post('/verify-payment', authenticate, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured' });
    }

    const { paymentIntentId } = req.body;
    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID is required' });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ 
        error: 'Payment not completed',
        status: paymentIntent.status 
      });
    }

    // Find profile by customer ID
    const profile = await Profile.findOne({ stripeCustomerId: paymentIntent.customer });
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Check if already processed (invoice exists)
    const existingInvoice = await Invoice.findOne({ 
      stripePaymentIntentId: paymentIntentId 
    });
    
    if (existingInvoice) {
      return res.json({ 
        message: 'Payment already processed',
        invoice: existingInvoice 
      });
    }

    // Get plan from metadata
    const plan = PLANS[paymentIntent.metadata?.planId];
    if (!plan) {
      return res.status(400).json({ error: 'Invalid plan in payment intent' });
    }

    const planType = paymentIntent.metadata?.planType || 'topup';

    // Add credits
    if (planType === 'topup') {
      profile.credits = (profile.credits || 0) + plan.credits;
    } else {
      profile.credits = (profile.credits || 0) + plan.credits;
      profile.subscriptionPlan = paymentIntent.metadata.planId;
      profile.subscriptionCredits = plan.credits;
      
      const expirationDate = new Date();
      if (plan.interval === 'month') {
        expirationDate.setMonth(expirationDate.getMonth() + 1);
      } else if (plan.interval === 'year') {
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);
      }
      profile.subscriptionExpiresAt = expirationDate;
    }
    await profile.save();

    // Create invoice with unique invoice number
    let invoiceNumber;
    let invoiceExists = true;
    let attempts = 0;
    
    // Generate unique invoice number (retry if duplicate)
    while (invoiceExists && attempts < 10) {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);
      invoiceNumber = `INV-${timestamp}-${random}`;
      invoiceExists = await Invoice.findOne({ invoiceNumber });
      attempts++;
    }
    
    if (invoiceExists) {
      throw new Error('Failed to generate unique invoice number');
    }

    let invoice;
    try {
      invoice = new Invoice({
        userId: paymentIntent.metadata.userId,
        profileId: profile._id,
        invoiceNumber,
        planId: paymentIntent.metadata.planId,
        planName: plan.name,
        amount: plan.price,
        currency: 'usd',
        credits: plan.credits,
        status: 'paid',
        stripePaymentIntentId: paymentIntentId,
        invoiceId: invoiceNumber, // Use invoiceNumber as unique invoiceId
        paidAt: new Date(),
      });
      await invoice.save();
    } catch (saveError) {
      // Handle duplicate key errors (could be from old invoiceId index or invoiceNumber)
      if (saveError.code === 11000) {
        console.log('Duplicate key error detected, checking for existing invoice...');
        
        // First check by payment intent ID
        const existingInvoice = await Invoice.findOne({ 
          stripePaymentIntentId: paymentIntentId 
        });
        
        if (existingInvoice) {
          console.log('Invoice already exists for this payment intent');
          invoice = existingInvoice;
        } else {
          // Try generating a new invoice number and retry
          console.log('Retrying with new invoice number...');
          let newInvoiceNumber;
          let newInvoiceExists = true;
          let retryAttempts = 0;
          
          while (newInvoiceExists && retryAttempts < 10) {
            const timestamp = Date.now();
            const random = Math.floor(Math.random() * 100000);
            newInvoiceNumber = `INV-${timestamp}-${random}`;
            newInvoiceExists = await Invoice.findOne({ invoiceNumber: newInvoiceNumber });
            retryAttempts++;
          }
          
          if (newInvoiceExists) {
            throw new Error('Failed to generate unique invoice number after retry');
          }
          
          invoice = new Invoice({
            userId: paymentIntent.metadata.userId,
            profileId: profile._id,
            invoiceNumber: newInvoiceNumber,
            planId: paymentIntent.metadata.planId,
            planName: plan.name,
            amount: plan.price,
            currency: 'usd',
            credits: plan.credits,
            status: 'paid',
            stripePaymentIntentId: paymentIntentId,
            invoiceId: newInvoiceNumber, // Use invoiceNumber as unique invoiceId
            paidAt: new Date(),
          });
          await invoice.save();
        }
      } else {
        throw saveError;
      }
    }

    // Create notification
    try {
      const { createNotification } = await import('../utils/notifications.js');
      await createNotification({
        userId: profile._id,
        type: 'payment',
        title: 'Payment Successful',
        message: `Your payment of $${plan.price.toFixed(2)} for ${plan.name} has been processed. ${plan.credits} credits have been added to your account.`,
        link: '/invoices',
        metadata: {
          invoiceId: invoice._id.toString(),
          invoiceNumber: invoice.invoiceNumber,
          amount: plan.price,
          credits: plan.credits,
          planId: paymentIntent.metadata.planId,
        },
      });
    } catch (notifError) {
      console.error('Error creating notification:', notifError);
    }

    console.log('Payment verified and processed manually:', paymentIntentId);

    res.json({
      success: true,
      message: 'Payment processed successfully',
      credits: plan.credits,
      invoice: invoice,
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ 
      error: 'Failed to verify payment',
      details: error.message 
    });
  }
});

// Get all available plans (for admin panel)
router.get('/plans', authenticate, async (req, res) => {
  try {
    // Return all plans in a structured format
    const allPlans = {
      monthly: Object.entries(MONTHLY_PLANS).map(([id, plan]) => ({
        id,
        name: plan.name,
        price: plan.price,
        credits: plan.credits,
        interval: plan.interval,
      })),
      yearly: Object.entries(YEARLY_PLANS).map(([id, plan]) => ({
        id,
        name: plan.name,
        price: plan.price,
        credits: plan.credits,
        interval: plan.interval,
      })),
      topups: Object.entries(TOPUP_PLANS).map(([id, plan]) => ({
        id,
        name: plan.name,
        price: plan.price,
        credits: plan.credits,
        interval: plan.interval,
      })),
      all: Object.entries(PLANS).map(([id, plan]) => ({
        id,
        name: plan.name,
        price: plan.price,
        credits: plan.credits,
        interval: plan.interval,
      })),
    };
    res.json(allPlans);
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// Pay invoice (create payment intent for invoice)
router.post('/invoices/:id/pay', authenticate, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Stripe is not configured. Please set STRIPE_SECRET_KEY in environment variables.' });
    }

    const invoice = await Invoice.findOne({
      _id: req.params.id,
      profileId: req.profile._id,
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({ error: 'Invoice is already paid' });
    }

    const profile = await Profile.findById(req.profile._id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Create or get Stripe customer
    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.fullName,
        metadata: {
          userId: req.user._id.toString(),
          profileId: profile._id.toString(),
        },
      });
      customerId = customer.id;
      profile.stripeCustomerId = customerId;
      await profile.save();
      console.log('Created new Stripe customer:', customerId);
    } else {
      // Verify customer exists and is accessible with current key
      try {
        await stripe.customers.retrieve(customerId);
        console.log('Using existing Stripe customer:', customerId);
      } catch (error) {
        // Customer doesn't exist or is in wrong mode - create a new one
        console.warn('Existing customer not accessible, creating new one. Error:', error.message);
        const customer = await stripe.customers.create({
          email: profile.email,
          name: profile.fullName,
          metadata: {
            userId: req.user._id.toString(),
            profileId: profile._id.toString(),
          },
        });
        customerId = customer.id;
        profile.stripeCustomerId = customerId;
        await profile.save();
        console.log('Created new Stripe customer (replaced invalid one):', customerId);
      }
    }

    // Create payment intent for the invoice amount
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(invoice.amount * 100), // Convert to cents
      currency: invoice.currency || 'usd',
      customer: customerId,
      metadata: {
        invoiceId: invoice._id.toString(),
        invoiceNumber: invoice.invoiceNumber,
        planId: invoice.planId,
        planName: invoice.planName,
        credits: invoice.credits.toString(),
        profileId: profile._id.toString(),
        userId: req.user._id.toString(),
        type: 'invoice_payment',
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      invoiceId: invoice._id.toString(),
    });
  } catch (error) {
    console.error('Error creating payment intent for invoice:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Get invoices
router.get('/invoices', authenticate, async (req, res) => {
  try {
    const invoices = await Invoice.find({ profileId: req.profile._id })
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Download invoice (placeholder - would generate PDF in production)
router.get('/invoices/:id/download', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      profileId: req.profile._id,
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // In production, generate a PDF here
    // For now, return JSON
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
    
    // Placeholder - would use a PDF library like pdfkit
    res.json({ message: 'PDF generation not implemented yet', invoice });
  } catch (error) {
    console.error('Error downloading invoice:', error);
    res.status(500).json({ error: 'Failed to download invoice' });
  }
});

export default router;

