import { query } from '../config/db.js';

export async function recordActivity({ userId, eventType, entityType = null, entityId = null, metadata = {} }) {
  const sql = `
    INSERT INTO user_activity (user_id, event_type, entity_type, entity_id, metadata)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, user_id, event_type, entity_type, entity_id, metadata, created_at;
  `;
  const result = await query(sql, [userId, eventType, entityType, entityId, JSON.stringify(metadata)]);
  return result.rows[0];
}

export async function listRecentActivity(userId, limit = 10) {
  const sql = `
    SELECT id, user_id, event_type, entity_type, entity_id, metadata, created_at
    FROM user_activity
    WHERE user_id = $1
    ORDER BY created_at DESC
    LIMIT $2;
  `;
  const result = await query(sql, [userId, limit]);
  return result.rows;
}
