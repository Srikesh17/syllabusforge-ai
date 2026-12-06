CREATE TABLE IF NOT EXISTS audit_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_revision_id UUID NOT NULL
    REFERENCES question_revisions(id) ON DELETE CASCADE,
  request_id UUID NOT NULL,
  trigger_type VARCHAR(20) NOT NULL
    CHECK (trigger_type IN ('automatic', 'manual', 'regeneration')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued'
    CHECK (
      status IN (
        'queued',
        'processing',
        'completed',
        'failed'
      )
    ),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  error_code VARCHAR(80),
  lease_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, request_id)
);

CREATE INDEX IF NOT EXISTS idx_audit_jobs_user_status
ON audit_jobs(user_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_jobs_revision
ON audit_jobs(question_revision_id, created_at DESC);
