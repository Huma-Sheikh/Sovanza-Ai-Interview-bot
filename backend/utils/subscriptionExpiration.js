import Profile from '../models/Profile.js';
import { createNotification } from './notifications.js';

/**
 * Check and expire subscriptions that have passed their expiration date
 * This should be called periodically (e.g., via cron job or scheduled task)
 */
export async function checkAndExpireSubscriptions() {
  try {
    const now = new Date();
    
    // Find all profiles with expired subscriptions
    const expiredProfiles = await Profile.find({
      subscriptionExpiresAt: { $lte: now },
      subscriptionPlan: { $ne: 'free' },
      subscriptionGrantedBy: { $ne: 'admin' }, // Don't expire admin-granted subscriptions
    });

    console.log(`Found ${expiredProfiles.length} expired subscriptions to process`);

    for (const profile of expiredProfiles) {
      try {
        // Store subscription credits before removing
        const subscriptionCreditsToRemove = profile.subscriptionCredits || 0;
        const previousPlan = profile.subscriptionPlan;

        // Remove subscription credits
        if (subscriptionCreditsToRemove > 0) {
          const creditsBefore = profile.credits || 0;
          profile.credits = Math.max(0, creditsBefore - subscriptionCreditsToRemove);
        }
        
        profile.subscriptionCredits = 0;

        // Reset subscription plan
        profile.subscriptionPlan = 'free';
        profile.subscriptionExpiresAt = null;
        
        // Only clear stripeSubscriptionId if subscription is actually canceled in Stripe
        // Otherwise, keep it in case of renewal
        // profile.stripeSubscriptionId = null;
        
        if (profile.subscriptionGrantedBy === 'user') {
          profile.subscriptionGrantedBy = null;
        }

        await profile.save();

        // Create notification
        try {
          await createNotification({
            userId: profile._id,
            type: 'subscription',
            title: 'Subscription Expired',
            message: `Your ${previousPlan} subscription has expired. ${subscriptionCreditsToRemove} subscription credits have been removed. Please renew to continue using premium features.`,
            link: '/billing',
            metadata: {
              expiredAt: new Date(),
              previousPlan: previousPlan,
              creditsRemoved: subscriptionCreditsToRemove,
            },
          });
        } catch (notifError) {
          console.error('Error creating expiration notification:', notifError);
        }

        console.log(`Expired subscription for profile ${profile._id}, removed ${subscriptionCreditsToRemove} credits`);
      } catch (error) {
        console.error(`Error expiring subscription for profile ${profile._id}:`, error);
      }
    }

    return {
      processed: expiredProfiles.length,
      success: true,
    };
  } catch (error) {
    console.error('Error checking expired subscriptions:', error);
    return {
      processed: 0,
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get subscription expiration info for a profile
 */
export async function getSubscriptionExpirationInfo(profileId) {
  try {
    const profile = await Profile.findById(profileId);
    if (!profile) {
      return null;
    }

    const now = new Date();
    const isExpired = profile.subscriptionExpiresAt && profile.subscriptionExpiresAt <= now;
    const daysUntilExpiration = profile.subscriptionExpiresAt
      ? Math.ceil((profile.subscriptionExpiresAt - now) / (1000 * 60 * 60 * 24))
      : null;

    return {
      subscriptionPlan: profile.subscriptionPlan,
      subscriptionExpiresAt: profile.subscriptionExpiresAt,
      subscriptionCredits: profile.subscriptionCredits,
      isExpired,
      daysUntilExpiration: daysUntilExpiration !== null ? Math.max(0, daysUntilExpiration) : null,
      isActive: !isExpired && profile.subscriptionPlan !== 'free',
    };
  } catch (error) {
    console.error('Error getting subscription expiration info:', error);
    return null;
  }
}

