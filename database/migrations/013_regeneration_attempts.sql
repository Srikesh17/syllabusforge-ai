CREATE TABLE IF NOT EXISTS regeneration_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  source_revision_id UUID NOT NULL
    REFERENCES question_revisions(id),
  source_audit_report_id UUID NOT NULL
    REFERENCES audit_reports(id),
  result_revision_id UUID
    REFERENCES question_revisions(id),
  request_id UUID NOT NULL,
  status VARCHAR(20) NOT NULL
    CHECK (
      status IN (
        'queued',
        'processing',
        'completed',
        'failed'
      )
    ),
  model_name VARCHAR(150),
  prompt_version VARCHAR(50),
  input_tokens INTEGER CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens IS NULL OR output_tokens >= 0),
  latency_ms INTEGER CHECK (latency_ms IS NULL OR latency_ms >= 0),
  error_code VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, request_id)
);

CREATE INDEX IF NOT EXISTS idx_regeneration_attempts_question
ON regeneration_attempts(question_id, created_at DESC);
