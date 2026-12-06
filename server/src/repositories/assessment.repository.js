import { query, withTransaction } from '../config/db.js';

export async function createAssessment(userId, { title, description, subject, targetAudience, instructions }) {
  const sql = `
    INSERT INTO assessments (user_id, title, description, subject, target_audience, instructions)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
  const result = await query(sql, [userId, title, description || '', subject || '', targetAudience || '', instructions || '']);
  return result.rows[0];
}

export async function listAssessments(userId) {
  const sql = `
    SELECT a.*,
           COUNT(ai.id)::int AS item_count,
           COALESCE(SUM(ai.marks), 0)::numeric AS total_marks
    FROM assessments a
    LEFT JOIN assessment_items ai ON ai.assessment_id = a.id
    WHERE a.user_id = $1
    GROUP BY a.id
    ORDER BY a.updated_at DESC;
  `;
  const result = await query(sql, [userId]);
  return result.rows;
}

export async function findAssessmentById(assessmentId, userId) {
  const sql = `
    SELECT a.*
    FROM assessments a
    WHERE a.id = $1 AND a.user_id = $2;
  `;
  const result = await query(sql, [assessmentId, userId]);
  return result.rows[0] || null;
}

export async function updateAssessment(assessmentId, userId, updates) {
  const fields = [];
  const values = [assessmentId, userId];
  let idx = 3;

  const map = {
    title: 'title',
    description: 'description',
    subject: 'subject',
    targetAudience: 'target_audience',
    instructions: 'instructions',
    status: 'status'
  };

  for (const [key, col] of Object.entries(map)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = $${idx}`);
      values.push(updates[key]);
      idx++;
    }
  }

  if (fields.length === 0) {
    return findAssessmentById(assessmentId, userId);
  }

  const sql = `
    UPDATE assessments
    SET ${fields.join(', ')}, updated_at = NOW()
    WHERE id = $1 AND user_id = $2
    RETURNING *;
  `;
  const result = await query(sql, values);
  return result.rows[0] || null;
}

export async function deleteAssessment(assessmentId, userId) {
  const sql = `
    DELETE FROM assessments
    WHERE id = $1 AND user_id = $2
    RETURNING id;
  `;
  const result = await query(sql, [assessmentId, userId]);
  return result.rows[0] || null;
}

export async function listAssessmentItems(assessmentId) {
  const sql = `
    SELECT ai.id, ai.assessment_id, ai.question_id, ai.position, ai.marks, ai.created_at,
           q.question_type, q.question_text, q.difficulty, q.bloom_level, q.topic, q.tags,
           q.question_data, q.explanation, q.source_evidence, q.active_revision_id,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           qrs.approved_revision_id,
           ar.overall_score AS latest_audit_score,
           ar.quality_outcome AS latest_quality_outcome
    FROM assessment_items ai
    INNER JOIN questions q ON q.id = ai.question_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN LATERAL (
      SELECT overall_score, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    WHERE ai.assessment_id = $1
    ORDER BY ai.position ASC;
  `;
  const result = await query(sql, [assessmentId]);
  return result.rows;
}

export async function replaceAssessmentItems(assessmentId, items) {
  return withTransaction(async (client) => {
    await client.query(`DELETE FROM assessment_items WHERE assessment_id = $1;`, [assessmentId]);

    const inserted = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const sql = `
        INSERT INTO assessment_items (assessment_id, question_id, position, marks)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;
      const res = await client.query(sql, [assessmentId, item.questionId, i + 1, item.marks]);
      inserted.push(res.rows[0]);
    }

    await client.query(`UPDATE assessments SET updated_at = NOW() WHERE id = $1;`, [assessmentId]);
    return inserted;
  });
}

export async function verifyOwnedApprovedQuestions(userId, questionIds) {
  if (!questionIds || questionIds.length === 0) {
    return [];
  }
  const sql = `
    SELECT q.id, q.active_revision_id,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           qrs.approved_revision_id,
           qr.content_snapshot
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN question_revisions qr ON qr.id = COALESCE(qrs.approved_revision_id, q.active_revision_id)
    WHERE gb.user_id = $1 AND q.id = ANY($2::uuid[]);
  `;
  const result = await query(sql, [userId, questionIds]);
  return result.rows;
}
