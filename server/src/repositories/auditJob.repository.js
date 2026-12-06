import { query } from '../config/db.js';

export async function findJobByRequestId(userId, requestId) {
  const sql = `
    SELECT id, user_id, question_revision_id, request_id, trigger_type, status,
           attempt_count, error_code, lease_expires_at, created_at, started_at, completed_at
    FROM audit_jobs
    WHERE user_id = $1 AND request_id = $2;
  `;
  const result = await query(sql, [userId, requestId]);
  return result.rows[0] || null;
}

export async function findJobById(jobId, userId) {
  const sql = `
    SELECT aj.id, aj.user_id, aj.question_revision_id, aj.request_id, aj.trigger_type,
           aj.status, aj.attempt_count, aj.error_code, aj.lease_expires_at,
           aj.created_at, aj.started_at, aj.completed_at,
           ar.id AS audit_report_id
    FROM audit_jobs aj
    LEFT JOIN audit_reports ar ON ar.audit_job_id = aj.id
    WHERE aj.id = $1 AND aj.user_id = $2;
  `;
  const result = await query(sql, [jobId, userId]);
  return result.rows[0] || null;
}

export async function createAuditJob(dbClient, {
  userId,
  questionRevisionId,
  requestId,
  triggerType = 'manual',
  status = 'processing'
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO audit_jobs (
      user_id, question_revision_id, request_id, trigger_type, status,
      attempt_count, started_at, lease_expires_at
    )
    VALUES ($1, $2, $3, $4, $5, 1, NOW(), NOW() + INTERVAL '2 minutes')
    RETURNING id, user_id, question_revision_id, request_id, trigger_type, status,
              attempt_count, error_code, lease_expires_at, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [userId, questionRevisionId, requestId, triggerType, status]);
  return result.rows[0];
}

export async function markJobCompleted(dbClient, jobId) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE audit_jobs
    SET status = 'completed',
        error_code = NULL,
        lease_expires_at = NULL,
        completed_at = NOW()
    WHERE id = $1 AND status IN ('queued', 'processing')
    RETURNING id, user_id, question_revision_id, request_id, trigger_type, status,
              attempt_count, error_code, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [jobId]);
  return result.rows[0] || null;
}

export async function markJobFailed(dbClient, jobId, errorCode) {
  const runner = dbClient || { query };
  const sql = `
    UPDATE audit_jobs
    SET status = 'failed',
        error_code = $2,
        lease_expires_at = NULL,
        completed_at = NOW()
    WHERE id = $1
    RETURNING id, user_id, question_revision_id, request_id, trigger_type, status,
              attempt_count, error_code, created_at, started_at, completed_at;
  `;
  const result = await runner.query(sql, [jobId, errorCode]);
  return result.rows[0] || null;
}

export async function countDailyUserAudits(userId) {
  const sql = `
    SELECT COUNT(*)::int AS count
    FROM audit_jobs
    WHERE user_id = $1 AND created_at >= CURRENT_DATE;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.count || 0;
}

export async function countActiveAuditJobs(userId) {
  const sql = `
    SELECT COUNT(*)::int AS active_count
    FROM audit_jobs
    WHERE user_id = $1 AND status = 'processing' AND lease_expires_at > NOW();
  `;
  const result = await query(sql, [userId]);
  return result.rows[0]?.active_count || 0;
}
