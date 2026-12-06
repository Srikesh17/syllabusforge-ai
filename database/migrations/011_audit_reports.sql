CREATE TABLE IF NOT EXISTS audit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_job_id UUID NOT NULL UNIQUE
    REFERENCES audit_jobs(id) ON DELETE CASCADE,
  question_revision_id UUID NOT NULL
    REFERENCES question_revisions(id) ON DELETE CASCADE,
  overall_score NUMERIC(5,2)
    CHECK (overall_score IS NULL OR (overall_score >= 0 AND overall_score <= 100)),
  quality_outcome VARCHAR(30) NOT NULL
    CHECK (
      quality_outcome IN (
        'passed',
        'needs_revision',
        'critical_issues',
        'inconclusive'
      )
    ),
  dimension_scores JSONB NOT NULL,
  answer_assessment JSONB,
  summary TEXT NOT NULL,
  uncertainties JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggested_difficulty VARCHAR(20),
  suggested_bloom_level VARCHAR(30),
  rubric_version VARCHAR(50) NOT NULL,
  scoring_policy_version VARCHAR(50) NOT NULL,
  critic_model VARCHAR(150) NOT NULL,
  prompt_version VARCHAR(50) NOT NULL,
  input_tokens INTEGER CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens IS NULL OR output_tokens >= 0),
  latency_ms INTEGER CHECK (latency_ms IS NULL OR latency_ms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_reports_revision_created
ON audit_reports(question_revision_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_reports_outcome
ON audit_reports(quality_outcome);
