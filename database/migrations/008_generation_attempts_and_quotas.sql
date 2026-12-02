CREATE TABLE IF NOT EXISTS generation_attempts (
  id BIGSERIAL PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES generation_batches(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL CHECK (attempt_number >= 1),
  model_name VARCHAR(150),
  prompt_version VARCHAR(50),
  status VARCHAR(40) NOT NULL
    CHECK (status IN (
      'success',
      'timeout',
      'rate_limited',
      'invalid_json',
      'invalid_schema',
      'invalid_evidence',
      'insufficient_source',
      'repaired_success',
      'repair_failed',
      'provider_error'
    )),
  error_category VARCHAR(80),
  input_tokens INTEGER CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens IS NULL OR output_tokens >= 0),
  latency_ms INTEGER CHECK (latency_ms IS NULL OR latency_ms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generation_attempts_batch
ON generation_attempts(batch_id, attempt_number ASC);

CREATE TABLE IF NOT EXISTS ai_daily_usage (
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  batches_count INTEGER NOT NULL DEFAULT 0 CHECK (batches_count >= 0),
  tokens_used INTEGER NOT NULL DEFAULT 0 CHECK (tokens_used >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usage_date, user_id)
);
