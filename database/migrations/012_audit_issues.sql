CREATE TABLE IF NOT EXISTS audit_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_report_id UUID NOT NULL
    REFERENCES audit_reports(id) ON DELETE CASCADE,
  category VARCHAR(80) NOT NULL,
  severity VARCHAR(20) NOT NULL
    CHECK (severity IN ('critical', 'major', 'minor')),
  affected_field VARCHAR(100),
  description TEXT NOT NULL,
  suggested_fix TEXT,
  source_evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_issues_report
ON audit_issues(audit_report_id);

CREATE INDEX IF NOT EXISTS idx_audit_issues_severity
ON audit_issues(severity);

CREATE INDEX IF NOT EXISTS idx_audit_issues_category
ON audit_issues(category);
