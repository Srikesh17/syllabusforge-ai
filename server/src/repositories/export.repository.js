import { query } from '../config/db.js';

export async function createExportRecord({
  assessmentVersionId,
  userId,
  exportFormat,
  exportVariant,
  fileName,
  mimeType
}) {
  const sql = `
    INSERT INTO assessment_exports (
      assessment_version_id, user_id, export_format, export_variant,
      file_name, mime_type, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, 'pending')
    RETURNING *;
  `;
  const result = await query(sql, [
    assessmentVersionId,
    userId,
    exportFormat,
    exportVariant,
    fileName,
    mimeType
  ]);
  return result.rows[0];
}

export async function completeExportRecord(exportId, fileSizeBytes) {
  const sql = `
    UPDATE assessment_exports
    SET status = 'completed',
        file_size_bytes = $2,
        completed_at = NOW()
    WHERE id = $1
    RETURNING *;
  `;
  const result = await query(sql, [exportId, fileSizeBytes]);
  return result.rows[0];
}

export async function failExportRecord(exportId, errorMessage) {
  const sql = `
    UPDATE assessment_exports
    SET status = 'failed',
        error_message = $2,
        completed_at = NOW()
    WHERE id = $1
    RETURNING *;
  `;
  const result = await query(sql, [exportId, errorMessage]);
  return result.rows[0];
}

export async function countDailyExportsForUser(userId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM assessment_exports
    WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '24 hours';
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.count || 0;
}

export async function listExports(userId, filters = {}) {
  const { format = 'all', variant = 'all', page = 1, limit = 20 } = filters;
  const conditions = ['ae.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (format && format !== 'all') {
    conditions.push(`ae.export_format = $${idx}`);
    values.push(format);
    idx++;
  }
  if (variant && variant !== 'all') {
    conditions.push(`ae.export_variant = $${idx}`);
    values.push(variant);
    idx++;
  }

  const whereClause = conditions.join(' AND ');
  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM assessment_exports ae
    WHERE ${whereClause};
  `;
  const countRes = await query(countSql, values);
  const total = countRes.rows[0]?.total || 0;

  const offset = (page - 1) * limit;
  const sql = `
    SELECT ae.*, av.title AS assessment_title, av.version_number, av.assessment_id
    FROM assessment_exports ae
    INNER JOIN assessment_versions av ON av.id = ae.assessment_version_id
    WHERE ${whereClause}
    ORDER BY ae.created_at DESC
    LIMIT $${idx} OFFSET $${idx + 1};
  `;
  const rowsRes = await query(sql, [...values, limit, offset]);

  return {
    exports: rowsRes.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
}

export async function findExportById(exportId, userId) {
  const sql = `
    SELECT ae.*, av.title AS assessment_title, av.version_number, av.assessment_id
    FROM assessment_exports ae
    INNER JOIN assessment_versions av ON av.id = ae.assessment_version_id
    WHERE ae.id = $1 AND ae.user_id = $2;
  `;
  const result = await query(sql, [exportId, userId]);
  return result.rows[0] || null;
}
