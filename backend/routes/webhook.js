import express from 'express';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import Profile from '../models/Profile.js';
import Invoice from '../models/Invoice.js';
import { createNotification } from '../utils/notifications.js';
import { checkAndExpireSubscriptions } from '../utils/subscriptionExpiration.js';

// Load environment variables
dotenv.config();

const router = express.Router();

// Initialize Stripe (only if key is provided)
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2024-11-20.acacia',
}) : null;

// Plan configurations (must match billing.js)
const MONTHLY_PLANS = {
  'starter-monthly': {
    name: 'Starter Monthly',
    price: 8.99,
    credits: 80,
  },
  'pro-monthly': {
    name: 'Pro Monthly',
    price: 14.99,
    credits: 200,
  },
  'elite-monthly': {
    name: 'Elite Monthly',
    price: 21.99,
    credits: 400,
  },
};

const YEARLY_PLANS = {
  'starter-yearly': {
    name: 'Starter Yearly',
    price: 79,
    credits: 1200,
  },
  'pro-yearly': {
    name: 'Pro Yearly',
    price: 129,
    credits: 2400,
  },
  'elite-yearly': {
    name: 'Elite Yearly',
    price: 179,
    credits: 4800,
  },
};

const TOPUP_PLANS = {
  'topup-50': {
    name: 'Top Up 50',
    price: 5,
    credits: 50,
  },
  'topup-120': {
    name: 'Top Up 120',
    price: 10,
    credits: 120,
  },
  'topup-300': {
    name: 'Top Up 300',
    price: 20,
    credits: 300,
  },
  'topup-900': {
    name: 'Top Up 900',
    price: 50,
    credits: 900,
  },
};

const PLANS = {
  ...MONTHLY_PLANS,
  ...YEARLY_PLANS,
  ...TOPUP_PLANS,
};

// Stripe webhook handler
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) {
    console.error('Stripe is not configured');
    return res.status(503).json({ error: 'Stripe is not configured' });
  }

  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  if (!webhookSecret) {
    console.error('Stripe webhook secret is not configured');
    return res.status(503).json({ error: 'Webhook secret not configured' });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle payment intent succeeded (for inline payments)
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;

    try {
      const profile = await Profile.findOne({ stripeCustomerId: paymentIntent.customer });
      if (!profile) {
        console.error('Profile not found for customer:', paymentIntent.customer);
        return;
      }

      // Check if this is an invoice payment
      if (paymentIntent.metadata?.type === 'invoice_payment' && paymentIntent.metadata?.invoiceId) {
        // Update existing invoice
        const invoice = await Invoice.findById(paymentIntent.metadata.invoiceId);
        if (invoice) {
          invoice.status = 'paid';
          invoice.paidAt = new Date();
          invoice.stripePaymentIntentId = paymentIntent.id;
          await invoice.save();

          // Add credits to profile
          profile.credits = (profile.credits || 0) + invoice.credits;
          await profile.save();

          // Create payment notification
          try {
            await createNotification({
              userId: profile._id,
              type: 'payment',
              title: 'Invoice Paid',
              message: `Your payment of $${invoice.amount.toFixed(2)} for invoice ${invoice.invoiceNumber} has been processed. ${invoice.credits} credits have been added to your account.`,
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

          console.log('Invoice payment successful, credits added:', invoice.credits);
          return;
        }
      }

      // Regular plan payment flow
      const plan = PLANS[paymentIntent.metadata?.planId];
      if (!plan) {
        console.error('Invalid plan:', paymentIntent.metadata?.planId);
        return;
      }

      const planType = paymentIntent.metadata?.planType || 'topup';

      // Add credits to profile
      if (planType === 'topup') {
        // One-time top-up: add credits permanently
        profile.credits = (profile.credits || 0) + plan.credits;
      } else {
        // For subscriptions, add credits and set subscription plan with expiration
        profile.credits = (profile.credits || 0) + plan.credits;
        profile.subscriptionPlan = paymentIntent.metadata.planId;
        profile.subscriptionCredits = plan.credits; // Track subscription credits
        
        // Set expiration date based on plan interval
        const expirationDate = new Date();
        if (plan.interval === 'month') {
          expirationDate.setMonth(expirationDate.getMonth() + 1);
        } else if (plan.interval === 'year') {
          expirationDate.setFullYear(expirationDate.getFullYear() + 1);
        }
        profile.subscriptionExpiresAt = expirationDate;
        
        // Store Stripe subscription ID if available
        if (paymentIntent.metadata?.subscriptionId) {
          profile.stripeSubscriptionId = paymentIntent.metadata.subscriptionId;
        }
      }
      await profile.save();

      // Generate unique invoice number
      let invoiceNumber;
      let invoiceExists = true;
      let attempts = 0;
      
      while (invoiceExists && attempts < 10) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        invoiceNumber = `INV-${timestamp}-${random}`;
        invoiceExists = await Invoice.findOne({ invoiceNumber });
        attempts++;
      }
      
      if (invoiceExists) {
        console.error('Failed to generate unique invoice number');
        return;
      }

      // Check if invoice already exists for this payment intent
      const existingInvoice = await Invoice.findOne({ 
        stripePaymentIntentId: paymentIntent.id 
      });
      
      if (existingInvoice) {
        console.log('Invoice already exists for payment intent:', paymentIntent.id);
        return;
      }

      // Create invoice
      const invoice = new Invoice({
        userId: paymentIntent.metadata.userId,
        profileId: profile._id,
        invoiceNumber,
        planId: paymentIntent.metadata.planId,
        planName: plan.name,
        amount: plan.price,
        currency: 'usd',
        credits: plan.credits,
        status: 'paid',
        stripePaymentIntentId: paymentIntent.id,
        invoiceId: invoiceNumber, // Use invoiceNumber as unique invoiceId
        paidAt: new Date(),
      });
      
      try {
        await invoice.save();
      } catch (saveError) {
        // Handle duplicate key errors (could be from old invoiceId index or invoiceNumber)
        if (saveError.code === 11000) {
          console.log('Duplicate key error in webhook, checking for existing invoice...');
          
          // Check if invoice already exists
          const duplicateInvoice = await Invoice.findOne({ 
            stripePaymentIntentId: paymentIntent.id 
          });
          
          if (duplicateInvoice) {
            console.log('Invoice already processed by another handler');
            invoice = duplicateInvoice;
          } else {
            // Try generating a new invoice number and retry
            console.log('Retrying with new invoice number in webhook...');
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
              console.error('Failed to generate unique invoice number after retry in webhook');
              return;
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
              stripePaymentIntentId: paymentIntent.id,
              invoiceId: newInvoiceNumber, // Use invoiceNumber as unique invoiceId
              paidAt: new Date(),
            });
            await invoice.save();
          }
        } else {
          console.error('Error saving invoice in webhook:', saveError);
          throw saveError;
        }
      }

      // Create payment notification
      try {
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
        console.error('Error creating payment notification:', notifError);
      }

      console.log('Payment successful, credits added:', plan.credits);
    } catch (error) {
      console.error('Error processing payment intent webhook:', error);
    }
  }

  // Handle different event types
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
      const profile = await Profile.findById(session.metadata?.profileId);
      if (!profile) {
        console.error('Profile not found:', session.metadata?.profileId);
        return res.status(404).json({ error: 'Profile not found' });
      }

      const plan = PLANS[session.metadata?.planId];
      if (!plan) {
        console.error('Invalid plan:', session.metadata?.planId);
        return res.status(400).json({ error: 'Invalid plan' });
      }

      const planType = session.metadata?.planType || 'topup';

      // For one-time top-ups, add credits immediately
      if (planType === 'topup') {
        profile.credits = (profile.credits || 0) + plan.credits;
      } else {
        // For subscriptions, add credits and set subscription plan with expiration
        profile.credits = (profile.credits || 0) + plan.credits;
        profile.subscriptionPlan = session.metadata.planId;
        profile.subscriptionCredits = plan.credits; // Track subscription credits
        
        // Set expiration date based on plan interval
        const expirationDate = new Date();
        if (plan.interval === 'month') {
          expirationDate.setMonth(expirationDate.getMonth() + 1);
        } else if (plan.interval === 'year') {
          expirationDate.setFullYear(expirationDate.getFullYear() + 1);
        }
        profile.subscriptionExpiresAt = expirationDate;
        
        // Store Stripe subscription ID from session
        if (session.subscription) {
          profile.stripeSubscriptionId = session.subscription;
        }
      }
      await profile.save();

      // Generate invoice number
      const invoiceCount = await Invoice.countDocuments();
      const invoiceNumber = `INV-${Date.now()}-${invoiceCount + 1}`;

      // Create invoice
      const invoice = new Invoice({
        userId: session.metadata.userId,
        profileId: profile._id,
        invoiceNumber,
        planId: session.metadata.planId,
        planName: plan.name,
        amount: plan.price,
        currency: 'usd',
        credits: plan.credits,
        status: 'paid',
        stripeInvoiceId: session.id,
        invoiceId: invoiceNumber, // Use invoiceNumber as unique invoiceId
        paidAt: new Date(),
      });
      await invoice.save();

      // Create payment notification
      try {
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
            planId: session.metadata.planId,
          },
        });
      } catch (notifError) {
        console.error('Error creating payment notification:', notifError);
      }

      console.log('Payment successful, credits added:', plan.credits);
    } catch (error) {
      console.error('Error processing webhook:', error);
    }
  }

  // Handle subscription renewal events
  if (event.type === 'invoice.payment_succeeded') {
    const invoice = event.data.object;

    try {
      // Get subscription details
      if (invoice.subscription) {
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
        const customerId = subscription.customer;
        
        // Find profile by Stripe customer ID
        const profile = await Profile.findOne({ stripeCustomerId: customerId });
        if (!profile) {
          console.error('Profile not found for customer:', customerId);
          return;
        }

        // Get plan from subscription metadata or price
        const priceId = subscription.items.data[0]?.price?.id;
        // You may need to map price IDs to plan IDs here
        // For now, we'll try to get it from metadata
        const planId = subscription.metadata?.planId;
        
        if (planId && PLANS[planId]) {
          const plan = PLANS[planId];
          // Add credits on renewal
          profile.credits = (profile.credits || 0) + plan.credits;
          profile.subscriptionCredits = plan.credits;
          
          // Update expiration date based on plan interval
          const expirationDate = new Date();
          if (plan.interval === 'month') {
            expirationDate.setMonth(expirationDate.getMonth() + 1);
          } else if (plan.interval === 'year') {
            expirationDate.setFullYear(expirationDate.getFullYear() + 1);
          }
          profile.subscriptionExpiresAt = expirationDate;
          
          await profile.save();

          // Create subscription renewal notification
          try {
            await createNotification({
              userId: profile._id,
              type: 'subscription',
              title: 'Subscription Renewed',
              message: `Your ${plan.name} subscription has been renewed. ${plan.credits} credits have been added to your account.`,
              link: '/billing',
              metadata: {
                planId,
                planName: plan.name,
                credits: plan.credits,
              },
            });
          } catch (notifError) {
            console.error('Error creating renewal notification:', notifError);
          }

          console.log('Subscription renewed, credits added:', plan.credits);
        }
      }
    } catch (error) {
      console.error('Error processing subscription renewal:', error);
    }
  }

  // Handle subscription cancellation/expiration
  if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.updated') {
    const subscription = event.data.object;

    try {
      const profile = await Profile.findOne({ stripeSubscriptionId: subscription.id });
      if (!profile) {
        console.error('Profile not found for subscription:', subscription.id);
        return;
      }

      // If subscription is canceled or expired
      if (subscription.status === 'canceled' || subscription.status === 'unpaid' || subscription.status === 'past_due') {
        // Remove subscription credits
        if (profile.subscriptionCredits > 0) {
          profile.credits = Math.max(0, (profile.credits || 0) - profile.subscriptionCredits);
          profile.subscriptionCredits = 0;
        }
        
        // Reset subscription plan
        profile.subscriptionPlan = 'free';
        profile.subscriptionExpiresAt = null;
        profile.stripeSubscriptionId = null;
        profile.subscriptionGrantedBy = null;
        await profile.save();

        // Create notification
        try {
          await createNotification({
            userId: profile._id,
            type: 'subscription',
            title: 'Subscription Expired',
            message: 'Your subscription has expired. Subscription credits have been removed. Please renew to continue using premium features.',
            link: '/billing',
            metadata: {
              subscriptionId: subscription.id,
              status: subscription.status,
            },
          });
        } catch (notifError) {
          console.error('Error creating expiration notification:', notifError);
        }

        console.log('Subscription expired, credits removed for profile:', profile._id);
      }
    } catch (error) {
      console.error('Error processing subscription cancellation:', error);
    }
  }

  res.json({ received: true });
});

export default router;

