CREATE TABLE IF NOT EXISTS generation_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  request_id UUID NOT NULL,
  assessment_title VARCHAR(200) NOT NULL,
  document_version INTEGER NOT NULL CHECK (document_version >= 1),
  source_content_hash TEXT NOT NULL,
  configuration JSONB NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending',
      'processing',
      'completed',
      'failed',
      'insufficient_source'
    )),
  requested_count INTEGER NOT NULL CHECK (requested_count >= 1),
  generated_count INTEGER NOT NULL DEFAULT 0 CHECK (generated_count >= 0),
  model_name VARCHAR(150),
  prompt_version VARCHAR(50),
  input_tokens INTEGER CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens IS NULL OR output_tokens >= 0),
  latency_ms INTEGER CHECK (latency_ms IS NULL OR latency_ms >= 0),
  error_code VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, request_id)
);

CREATE INDEX IF NOT EXISTS idx_generation_batches_user_created
ON generation_batches(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_generation_batches_user_status
ON generation_batches(user_id, status);
