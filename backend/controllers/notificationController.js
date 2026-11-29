/**
 * Notification controller: fetches, marks as read, and emits real-time user notifications.
 */
const Notification = require('../models/Notification');
const { isDbConnected, memoryStore } = require('../config/db');
const { getIO } = require('../socket');
const {
  sendSuccess,
  createError,
  isValidId,
  formatDoc,
} = require('../utils/helpers');

/**
 * Persists a notification and pushes it to the user's Socket.IO room when connected.
 */
async function createAndEmitNotification({ userId, title, message, type = 'ride_status', metadata = {} }) {
  const baseData = {
    userId,
    title,
    message,
    type,
    isRead: false,
    metadata,
  };

  let payload;
  if (isDbConnected()) {
    const doc = await Notification.create(baseData);
    payload = formatDoc(doc);
  } else {
    payload = {
      id: `notif-${Date.now()}`,
      ...baseData,
      createdAt: new Date().toISOString(),
    };
    memoryStore.notifications.unshift(payload);
  }

  const io = getIO();
  if (io) {
    io.to(`user:${userId}`).emit('notification:new', payload);
  }

  return payload;
}

async function getNotifications(req, res, next) {
  try {
    const userId = req.user?.id || req.query.userId || 'guest-rider';
    let notifications;

    if (isDbConnected()) {
      const docs = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);
      notifications = docs.map((doc) => formatDoc(doc));
    } else {
      notifications = memoryStore.notifications.filter(
        (n) => n.userId === userId || n.userId === 'all'
      );
    }

    return sendSuccess(res, notifications, 'Notifications retrieved');
  } catch (err) {
    return next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    let updated = null;

    if (isDbConnected()) {
      if (isValidId(id)) {
        const doc = await Notification.findByIdAndUpdate(
          id,
          { isRead: true },
          { returnDocument: 'after' }
        );
        updated = formatDoc(doc);
      }
    } else {
      const notif = memoryStore.notifications.find((n) => n.id === id);
      if (notif) {
        notif.isRead = true;
        updated = notif;
      }
    }

    if (!updated) {
      throw createError(`Notification with id ${id} not found`, 404);
    }

    return sendSuccess(res, updated, 'Notification marked as read');
  } catch (err) {
    return next(err);
  }
}

async function sendTestNotification(req, res, next) {
  try {
    const userId = req.body.userId || req.user?.id || 'guest-rider';
    const notif = await createAndEmitNotification({
      userId,
      title: req.body.title || 'Service Reminder',
      message: req.body.message || 'Your vehicle is due for maintenance inspection.',
      type: req.body.type || 'system',
    });

    return sendSuccess(res, notif, 'Test notification dispatched', 201);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAndEmitNotification,
  getNotifications,
  markAsRead,
  sendTestNotification,
};
