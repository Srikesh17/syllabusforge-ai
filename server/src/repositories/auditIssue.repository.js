import { query } from '../config/db.js';

export async function insertAuditIssues(dbClient, auditReportId, issues = []) {
  const runner = dbClient || { query };
  const inserted = [];

  for (const issue of issues) {
    const sql = `
      INSERT INTO audit_issues (
        audit_report_id, category, severity, affected_field,
        description, suggested_fix, source_evidence
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, audit_report_id, category, severity, affected_field,
                description, suggested_fix, source_evidence, created_at;
    `;
    const result = await runner.query(sql, [
      auditReportId,
      issue.category,
      issue.severity,
      issue.field || 'general',
      issue.description,
      issue.suggestedFix || '',
      JSON.stringify(issue.sourceEvidence || [])
    ]);
    inserted.push(result.rows[0]);
  }

  return inserted;
}

export async function listIssuesByReportId(auditReportId) {
  const sql = `
    SELECT id, audit_report_id, category, severity, affected_field,
           description, suggested_fix, source_evidence, created_at
    FROM audit_issues
    WHERE audit_report_id = $1
    ORDER BY
      CASE severity WHEN 'critical' THEN 1 WHEN 'major' THEN 2 WHEN 'minor' THEN 3 END ASC,
      created_at ASC;
  `;
  const result = await query(sql, [auditReportId]);
  return result.rows;
}
