import { query } from '../config/db.js';
import * as questionRevisionRepository from './questionRevision.repository.js';

export async function insertQuestionsBatch(dbClient, batchId, questions) {
  const runner = dbClient || { query };
  const inserted = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const position = i + 1;

    const questionData =
      q.type === 'mcq'
        ? {
            options: q.options,
            correctOptionId: q.correctOptionId
          }
        : {
            language: q.language,
            buggyCode: q.buggyCode,
            expectedBehavior: q.expectedBehavior,
            bugDescription: q.bugDescription,
            correctedCode: q.correctedCode
          };

    const sql = `
      INSERT INTO questions (
        batch_id, question_type, question_text, difficulty, bloom_level,
        topic, tags, question_data, explanation, source_evidence, status, position
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'generated', $11)
      RETURNING id, batch_id, question_type, question_text, difficulty, bloom_level,
                topic, tags, question_data, explanation, source_evidence, status, position,
                active_revision_id, created_at, updated_at;
    `;

    const result = await runner.query(sql, [
      batchId,
      q.type,
      q.question,
      q.difficulty,
      q.bloomLevel,
      q.topic || '',
      q.tags || [],
      JSON.stringify(questionData),
      q.explanation,
      JSON.stringify(q.sourceEvidence),
      position
    ]);

    const questionRow = result.rows[0];

    const revision = await questionRevisionRepository.createRevision(runner, {
      questionId: questionRow.id,
      revisionNumber: 1,
      parentRevisionId: null,
      revisionOrigin: 'initial_generation',
      contentSnapshot: {
        questionType: questionRow.question_type,
        questionText: questionRow.question_text,
        difficulty: questionRow.difficulty,
        bloomLevel: questionRow.bloom_level,
        topic: questionRow.topic,
        tags: questionRow.tags,
        questionData: questionRow.question_data,
        explanation: questionRow.explanation,
        sourceEvidence: questionRow.source_evidence
      }
    });

    await runner.query(
      'UPDATE questions SET active_revision_id = $2 WHERE id = $1;',
      [questionRow.id, revision.id]
    );

    await runner.query(
      `INSERT INTO question_review_states (question_id, user_id, review_status)
       SELECT $1, gb.user_id, 'pending_review'
       FROM generation_batches gb
       WHERE gb.id = $2
       ON CONFLICT (question_id) DO NOTHING;`,
      [questionRow.id, batchId]
    );

    questionRow.active_revision_id = revision.id;
    questionRow.review_status = 'pending_review';
    inserted.push(questionRow);
  }

  return inserted;
}

export async function listQuestionsByBatchId(batchId, userId) {
  const sql = `
    SELECT q.id, q.batch_id, q.question_type, q.question_text, q.difficulty,
           q.bloom_level, q.topic, q.tags, q.question_data, q.explanation,
           q.source_evidence, q.status, q.position, q.active_revision_id,
           q.created_at, q.updated_at,
           gb.assessment_title, gss.document_title,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           qrs.approved_revision_id,
           COALESCE(qrs.has_human_edits, FALSE) AS has_human_edits,
           ar.id AS latest_audit_report_id, ar.overall_score AS latest_audit_score,
           ar.quality_outcome AS latest_quality_outcome,
           aj.status AS latest_audit_job_status,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'critical') AS critical_issue_count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN LATERAL (
      SELECT id, overall_score, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    LEFT JOIN LATERAL (
      SELECT status
      FROM audit_jobs
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) aj ON TRUE
    WHERE q.batch_id = $1 AND gb.user_id = $2
    ORDER BY q.position ASC;
  `;
  const result = await query(sql, [batchId, userId]);
  return result.rows;
}

export async function listQuestions({
  userId,
  search,
  questionType,
  difficulty,
  bloomLevel,
  topic,
  batchId,
  reviewStatus,
  page = 1,
  limit = 12,
  sort = 'created_desc'
}) {
  const conditions = ['gb.user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (questionType && questionType !== 'all') {
    conditions.push(`q.question_type = $${idx}`);
    values.push(questionType);
    idx++;
  }

  if (difficulty && difficulty !== 'all') {
    conditions.push(`q.difficulty = $${idx}`);
    values.push(difficulty);
    idx++;
  }

  if (bloomLevel && bloomLevel !== 'all') {
    conditions.push(`q.bloom_level = $${idx}`);
    values.push(bloomLevel);
    idx++;
  }

  if (topic) {
    conditions.push(`q.topic ILIKE $${idx}`);
    values.push(`%${topic}%`);
    idx++;
  }

  if (batchId) {
    conditions.push(`q.batch_id = $${idx}`);
    values.push(batchId);
    idx++;
  }

  if (search) {
    conditions.push(`(q.question_text ILIKE $${idx} OR q.topic ILIKE $${idx} OR q.explanation ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  if (reviewStatus && reviewStatus !== 'all') {
    conditions.push(`COALESCE(qrs.review_status, 'pending_review') = $${idx}`);
    values.push(reviewStatus);
    idx++;
  }

  const whereClause = conditions.join(' AND ');

  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    WHERE ${whereClause};
  `;
  const countResult = await query(countSql, values);
  const total = countResult.rows[0]?.total || 0;

  const sortMap = {
    created_desc: 'q.created_at DESC, q.position ASC',
    created_asc: 'q.created_at ASC, q.position ASC',
    difficulty_asc: "CASE q.difficulty WHEN 'easy' THEN 1 WHEN 'medium' THEN 2 WHEN 'hard' THEN 3 END ASC",
    difficulty_desc: "CASE q.difficulty WHEN 'hard' THEN 1 WHEN 'medium' THEN 2 WHEN 'easy' THEN 3 END ASC"
  };
  const orderBy = sortMap[sort] || 'q.created_at DESC, q.position ASC';

  const offset = (page - 1) * limit;
  const selectSql = `
    SELECT q.id, q.batch_id, q.question_type, q.question_text, q.difficulty,
           q.bloom_level, q.topic, q.tags, q.question_data, q.explanation,
           q.source_evidence, q.status, q.position, q.active_revision_id,
           q.created_at, q.updated_at,
           gb.assessment_title, gss.document_title,
           COALESCE(qrs.review_status, 'pending_review') AS review_status,
           qrs.approved_revision_id,
           COALESCE(qrs.has_human_edits, FALSE) AS has_human_edits,
           ar.id AS latest_audit_report_id, ar.overall_score AS latest_audit_score,
           ar.quality_outcome AS latest_quality_outcome,
           aj.status AS latest_audit_job_status,
           (SELECT COUNT(*)::int FROM audit_issues ai WHERE ai.audit_report_id = ar.id AND ai.severity = 'critical') AS critical_issue_count
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    LEFT JOIN question_review_states qrs ON qrs.question_id = q.id
    LEFT JOIN LATERAL (
      SELECT id, overall_score, quality_outcome
      FROM audit_reports
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) ar ON TRUE
    LEFT JOIN LATERAL (
      SELECT status
      FROM audit_jobs
      WHERE question_revision_id = q.active_revision_id
      ORDER BY created_at DESC
      LIMIT 1
    ) aj ON TRUE
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${idx} OFFSET $${idx + 1};
  `;

  const rowsResult = await query(selectSql, [...values, limit, offset]);

  return {
    questions: rowsResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findQuestionById(questionId, userId) {
  const sql = `
    SELECT q.id, q.batch_id, q.question_type, q.question_text, q.difficulty,
           q.bloom_level, q.topic, q.tags, q.question_data, q.explanation,
           q.source_evidence, q.status, q.position, q.active_revision_id,
           q.created_at, q.updated_at,
           gb.assessment_title, gb.document_id, gb.document_version, gb.configuration,
           gss.document_title, gss.source_sections
    FROM questions q
    INNER JOIN generation_batches gb ON gb.id = q.batch_id
    LEFT JOIN generation_source_snapshots gss ON gss.batch_id = gb.id
    WHERE q.id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [questionId, userId]);
  return result.rows[0] || null;
}
