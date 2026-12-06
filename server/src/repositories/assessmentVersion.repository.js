import { query, withTransaction } from '../config/db.js';

export async function publishAssessmentVersion({
  assessmentId,
  userId,
  title,
  description,
  subject,
  targetAudience,
  instructions,
  totalMarks,
  compositionSummary,
  items
}) {
  return withTransaction(async (client) => {
    const verSql = `
      SELECT COALESCE(MAX(version_number), 0)::int + 1 AS next_version
      FROM assessment_versions
      WHERE assessment_id = $1;
    `;
    const verRes = await client.query(verSql, [assessmentId]);
    const versionNumber = verRes.rows[0]?.next_version || 1;

    const insertVerSql = `
      INSERT INTO assessment_versions (
        assessment_id, user_id, version_number, title, description, subject,
        target_audience, instructions, question_count, total_marks, composition_summary
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *;
    `;
    const versionRowRes = await client.query(insertVerSql, [
      assessmentId,
      userId,
      versionNumber,
      title,
      description,
      subject,
      targetAudience,
      instructions,
      items.length,
      totalMarks,
      JSON.stringify(compositionSummary)
    ]);
    const versionRow = versionRowRes.rows[0];

    for (const item of items) {
      const insertItemSql = `
        INSERT INTO assessment_version_items (
          assessment_version_id, question_id, question_revision_id, position, marks, question_snapshot
        )
        VALUES ($1, $2, $3, $4, $5, $6);
      `;
      await client.query(insertItemSql, [
        versionRow.id,
        item.questionId,
        item.questionRevisionId,
        item.position,
        item.marks,
        JSON.stringify(item.questionSnapshot)
      ]);
    }

    await client.query(
      `UPDATE assessments
       SET status = 'published',
           latest_published_version = $2,
           updated_at = NOW()
       WHERE id = $1;`,
      [assessmentId, versionNumber]
    );

    return versionRow;
  });
}

export async function listVersionsByAssessmentId(assessmentId, userId) {
  const sql = `
    SELECT *
    FROM assessment_versions
    WHERE assessment_id = $1 AND user_id = $2
    ORDER BY version_number DESC;
  `;
  const result = await query(sql, [assessmentId, userId]);
  return result.rows;
}

export async function findVersionById(versionId, userId) {
  const sql = `
    SELECT *
    FROM assessment_versions
    WHERE id = $1 AND user_id = $2;
  `;
  const result = await query(sql, [versionId, userId]);
  return result.rows[0] || null;
}

export async function listVersionItems(versionId) {
  const sql = `
    SELECT *
    FROM assessment_version_items
    WHERE assessment_version_id = $1
    ORDER BY position ASC;
  `;
  const result = await query(sql, [versionId]);
  return result.rows;
}
