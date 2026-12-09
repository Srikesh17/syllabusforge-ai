import { query } from '../config/db.js';

export async function upsertWeeklyReport({
  userId,
  periodStart,
  periodEnd,
  timezone = 'UTC',
  metricsSnapshot,
  metricDefinitionVersion = '1.0'
}) {
  const sql = `
    INSERT INTO weekly_reports (
      user_id, period_start, period_end, timezone, metrics_snapshot, metric_definition_version
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (user_id, period_start, period_end)
    DO UPDATE SET
      metrics_snapshot = EXCLUDED.metrics_snapshot,
      metric_definition_version = EXCLUDED.metric_definition_version
    RETURNING *;
  `;
  const result = await query(sql, [
    userId,
    periodStart,
    periodEnd,
    timezone,
    JSON.stringify(metricsSnapshot),
    metricDefinitionVersion
  ]);
  return result.rows[0];
}

export async function listWeeklyReports(userId) {
  const sql = `
    SELECT *
    FROM weekly_reports
    WHERE user_id = $1
    ORDER BY period_end DESC, created_at DESC;
  `;
  const result = await query(sql, [userId]);
  return result.rows;
}

export async function findWeeklyReportById(reportId, userId) {
  const sql = `
    SELECT *
    FROM weekly_reports
    WHERE id = $1 AND user_id = $2;
  `;
  const result = await query(sql, [reportId, userId]);
  return result.rows[0] || null;
}
