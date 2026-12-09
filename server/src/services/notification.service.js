import { ApiError } from '../utils/ApiError.js';
import * as notificationRepository from '../repositories/notification.repository.js';

export async function notifyUser({ userId, notificationType, title, message, relatedEntityId = null }) {
  return notificationRepository.createNotification({
    userId,
    notificationType,
    title,
    message,
    relatedEntityId
  });
}

export async function listUserNotifications(userId) {
  const items = await notificationRepository.listNotifications(userId, 50);
  const unreadCount = items.filter((n) => !n.read_at).length;
  return { notifications: items, unreadCount };
}

export async function markRead(userId, notificationId) {
  const row = await notificationRepository.markNotificationRead(notificationId, userId);
  if (!row) {
    throw new ApiError(404, 'Notification not found or access denied.');
  }
  return row;
}

export async function markAllRead(userId) {
  return notificationRepository.markAllNotificationsRead(userId);
}
