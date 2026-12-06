CREATE TABLE IF NOT EXISTS audit_issue_dispositions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_issue_id UUID NOT NULL
    REFERENCES audit_issues(id) ON DELETE CASCADE,
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  revision_id UUID NOT NULL
    REFERENCES question_revisions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  disposition VARCHAR(30) NOT NULL
    CHECK (
      disposition IN (
        'open',
        'fixed_by_human',
        'dismissed_with_reason',
        'acknowledged'
      )
    ),
  reason TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (audit_issue_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_audit_issue_dispositions_question_rev
ON audit_issue_dispositions(question_id, revision_id);
