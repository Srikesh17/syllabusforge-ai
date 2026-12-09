CREATE TABLE IF NOT EXISTS product_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key VARCHAR(255) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(80) NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  event_source VARCHAR(30) NOT NULL DEFAULT 'server' CHECK (event_source IN ('server', 'client', 'automation')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_events_user_time ON product_events(user_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_events_type_time ON product_events(event_type, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_events_entity ON product_events(entity_type, entity_id);

CREATE TABLE IF NOT EXISTS model_pricing_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_name VARCHAR(120) NOT NULL,
  input_price_per_million_tokens NUMERIC(12, 6) NOT NULL CHECK (input_price_per_million_tokens >= 0),
  output_price_per_million_tokens NUMERIC(12, 6) NOT NULL CHECK (output_price_per_million_tokens >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_until TIMESTAMPTZ,
  source_reference TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_model_pricing_model ON model_pricing_versions(model_name, effective_from DESC);

CREATE TABLE IF NOT EXISTS ai_usage_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id VARCHAR(255) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  operation_type VARCHAR(30) NOT NULL CHECK (operation_type IN ('generation', 'audit', 'regeneration', 'evaluation')),
  model_name VARCHAR(120) NOT NULL,
  prompt_version_id VARCHAR(120),
  generation_batch_id UUID REFERENCES generation_batches(id) ON DELETE SET NULL,
  evaluation_run_id UUID,
  automation_run_id UUID,
  input_tokens INTEGER CHECK (input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens >= 0),
  total_tokens INTEGER CHECK (total_tokens >= 0),
  cached_tokens INTEGER CHECK (cached_tokens >= 0),
  estimated_cost NUMERIC(12, 6) CHECK (estimated_cost >= 0),
  cost_currency VARCHAR(10),
  pricing_version_id UUID REFERENCES model_pricing_versions(id) ON DELETE SET NULL,
  latency_ms INTEGER CHECK (latency_ms >= 0),
  status VARCHAR(20) NOT NULL CHECK (status IN ('succeeded', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_user_created ON ai_usage_records(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_op_created ON ai_usage_records(operation_type, created_at DESC);
