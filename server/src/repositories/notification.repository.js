import { query } from '../config/db.js';

export async function createNotification({
  userId,
  notificationType,
  title,
  message,
  relatedEntityId = null
}) {
  const sql = `
    INSERT INTO notifications (
      user_id, notification_type, title, message, related_entity_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *;
  `;
  const result = await query(sql, [userId, notificationType, title, message, relatedEntityId]);
  return result.rows[0];
}

export async function listNotifications(userId, limit = 30) {
  const sql = `
    SELECT *
    FROM notifications
    WHERE user_id = $1
    ORDER BY created_at DESC
    LIMIT $2;
  `;
  const result = await query(sql, [userId, limit]);
  return result.rows;
}

export async function markNotificationRead(notificationId, userId) {
  const sql = `
    UPDATE notifications
    SET read_at = COALESCE(read_at, NOW())
    WHERE id = $1 AND user_id = $2
    RETURNING *;
  `;
  const result = await query(sql, [notificationId, userId]);
  return result.rows[0] || null;
}

export async function markAllNotificationsRead(userId) {
  const sql = `
    UPDATE notifications
    SET read_at = NOW()
    WHERE user_id = $1 AND read_at IS NULL;
  `;
  await query(sql, [userId]);
  return { markedAll: true };
}
