import Notification from '../models/Notification.js';

/**
 * Create a notification for a user
 * @param {Object} options
 * @param {string} options.userId - Profile ID of the user
 * @param {string} options.type - Type of notification: 'invoice', 'payment', 'subscription', 'credit', 'system'
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message
 * @param {string} options.link - Optional link (e.g., '/invoices')
 * @param {Object} options.metadata - Optional metadata object
 */
export async function createNotification({ userId, type, title, message, link = null, metadata = {} }) {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      link,
      metadata,
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

