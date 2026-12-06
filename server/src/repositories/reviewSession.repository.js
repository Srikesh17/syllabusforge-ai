import { query, withTransaction } from '../config/db.js';

export async function createSession(questionId, userId) {
  const sql = `
    INSERT INTO review_sessions (question_id, user_id, status)
    VALUES ($1, $2, 'active')
    RETURNING *;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows[0];
}

export async function findSessionById(sessionId, userId) {
  const sql = `
    SELECT *
    FROM review_sessions
    WHERE id = $1 AND user_id = $2;
  `;
  const result = await query(sql, [sessionId, userId]);
  return result.rows[0] || null;
}

export async function recordHeartbeat(sessionId, userId, incrementSeconds) {
  return withTransaction(async (client) => {
    const updateSessionSql = `
      UPDATE review_sessions
      SET last_heartbeat_at = NOW(),
          active_seconds = active_seconds + $3
      WHERE id = $1 AND user_id = $2 AND status = 'active'
      RETURNING *;
    `;
    const sessionRes = await client.query(updateSessionSql, [sessionId, userId, incrementSeconds]);
    const session = sessionRes.rows[0];
    if (!session) {
      return null;
    }

    if (incrementSeconds > 0) {
      const updateStateSql = `
        UPDATE question_review_states
        SET active_review_seconds = active_review_seconds + $2,
            updated_at = NOW()
        WHERE question_id = $1;
      `;
      await client.query(updateStateSql, [session.question_id, incrementSeconds]);
    }

    return session;
  });
}

export async function endSession(sessionId, userId) {
  const sql = `
    UPDATE review_sessions
    SET status = 'ended',
        ended_at = NOW()
    WHERE id = $1 AND user_id = $2 AND status = 'active'
    RETURNING *;
  `;
  const result = await query(sql, [sessionId, userId]);
  return result.rows[0] || null;
}
