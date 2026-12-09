CREATE TABLE IF NOT EXISTS automation_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  workflow_type VARCHAR(50) NOT NULL CHECK (workflow_type IN ('document_to_review', 'scheduled_generation', 'weekly_report')),
  source_document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  source_snapshot_policy VARCHAR(30) NOT NULL DEFAULT 'latest_at_run' CHECK (source_snapshot_policy IN ('latest_at_run', 'pinned_version')),
  pinned_snapshot_id UUID,
  generation_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  schedule_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  timezone VARCHAR(80) NOT NULL DEFAULT 'UTC',
  status VARCHAR(20) NOT NULL DEFAULT 'paused' CHECK (status IN ('enabled', 'paused', 'archived')),
  next_run_at TIMESTAMPTZ,
  last_run_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_automation_configs_user ON automation_configs(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_automation_configs_due ON automation_configs(status, next_run_at);

CREATE TABLE IF NOT EXISTS automation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_config_id UUID NOT NULL REFERENCES automation_configs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id VARCHAR(255) UNIQUE NOT NULL,
  scheduled_occurrence_at TIMESTAMPTZ,
  trigger_type VARCHAR(20) NOT NULL CHECK (trigger_type IN ('manual', 'scheduled', 'webhook')),
  source_snapshot_id UUID,
  generation_batch_id UUID REFERENCES generation_batches(id) ON DELETE SET NULL,
  external_execution_id VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'queued' CHECK (status IN (
    'queued', 'running', 'awaiting_generation', 'awaiting_audit',
    'regenerating', 'awaiting_human_review', 'completed',
    'partially_completed', 'failed', 'cancelled'
  )),
  result_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_category VARCHAR(80),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (automation_config_id, scheduled_occurrence_at)
);

CREATE INDEX IF NOT EXISTS idx_automation_runs_user_created ON automation_runs(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS automation_run_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_run_id UUID NOT NULL REFERENCES automation_runs(id) ON DELETE CASCADE,
  step_key VARCHAR(80) NOT NULL,
  attempt_number INTEGER NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  status VARCHAR(20) NOT NULL CHECK (status IN ('running', 'completed', 'failed', 'skipped')),
  related_entity_id UUID,
  safe_result_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_category VARCHAR(80),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE (automation_run_id, step_key, attempt_number)
);

CREATE TABLE IF NOT EXISTS webhook_nonces (
  nonce VARCHAR(255) PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);
