import { query } from '../config/db.js';

export async function getOverview(userId) {
  const sql = `
    SELECT
      COUNT(*)::int AS total_documents,
      COUNT(CASE WHEN status = 'draft' THEN 1 END)::int AS draft_documents,
      COUNT(CASE WHEN status = 'ready' THEN 1 END)::int AS ready_documents,
      COUNT(CASE WHEN status = 'archived' THEN 1 END)::int AS archived_documents
    FROM documents
    WHERE user_id = $1;
  `;
  const result = await query(sql, [userId]);
  const row = result.rows[0] || {};
  return {
    totalDocuments: row.total_documents || 0,
    draftDocuments: row.draft_documents || 0,
    readyDocuments: row.ready_documents || 0,
    archivedDocuments: row.archived_documents || 0
  };
}

export async function getRecentDocuments(userId, limit = 5) {
  const sql = `
    SELECT id, title, subject, topic, status, version, updated_at, created_at,
           SUBSTRING(content FROM 1 FOR 150) as content_preview
    FROM documents
    WHERE user_id = $1 AND status != 'archived'
    ORDER BY updated_at DESC
    LIMIT $2;
  `;
  const result = await query(sql, [userId, limit]);
  return result.rows;
}
