CREATE TABLE IF NOT EXISTS prompt_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_key VARCHAR(120) NOT NULL,
  prompt_type VARCHAR(30) NOT NULL CHECK (prompt_type IN ('generator', 'critic', 'regeneration', 'evaluation')),
  version VARCHAR(50) NOT NULL,
  content_hash VARCHAR(128) NOT NULL,
  model_name VARCHAR(120) NOT NULL,
  generation_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (prompt_key, version)
);

CREATE TABLE IF NOT EXISTS evaluation_datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_key VARCHAR(120) NOT NULL,
  version VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  verification_status VARCHAR(30) NOT NULL DEFAULT 'human_verified' CHECK (verification_status IN ('human_verified', 'needs_verification', 'draft')),
  content_hash VARCHAR(128) NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dataset_key, version)
);

CREATE TABLE IF NOT EXISTS evaluation_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES evaluation_datasets(id) ON DELETE CASCADE,
  case_key VARCHAR(120) NOT NULL,
  source_snapshot JSONB NOT NULL,
  task_specification JSONB NOT NULL,
  expected_outcome JSONB NOT NULL,
  evaluation_rubric JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_status VARCHAR(30) NOT NULL DEFAULT 'human_verified' CHECK (verification_status IN ('human_verified', 'needs_verification')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dataset_id, case_key)
);

CREATE TABLE IF NOT EXISTS evaluation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id VARCHAR(255) UNIQUE NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dataset_id UUID NOT NULL REFERENCES evaluation_datasets(id) ON DELETE RESTRICT,
  evaluation_mode VARCHAR(30) NOT NULL CHECK (evaluation_mode IN ('generator_only', 'generator_critic', 'paired_comparison', 'critic_benchmark')),
  generator_prompt_version_id UUID REFERENCES prompt_versions(id) ON DELETE SET NULL,
  critic_prompt_version_id UUID REFERENCES prompt_versions(id) ON DELETE SET NULL,
  model_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  evaluation_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'partially_completed', 'failed', 'cancelled')),
  is_mock BOOLEAN NOT NULL DEFAULT FALSE,
  requested_case_count INTEGER NOT NULL DEFAULT 0 CHECK (requested_case_count >= 0),
  completed_case_count INTEGER NOT NULL DEFAULT 0 CHECK (completed_case_count >= 0),
  failed_case_count INTEGER NOT NULL DEFAULT 0 CHECK (failed_case_count >= 0),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluation_runs_created ON evaluation_runs(created_by, created_at DESC);

CREATE TABLE IF NOT EXISTS evaluation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_run_id UUID NOT NULL REFERENCES evaluation_runs(id) ON DELETE CASCADE,
  evaluation_case_id UUID NOT NULL REFERENCES evaluation_cases(id) ON DELETE CASCADE,
  evaluation_variant VARCHAR(30) NOT NULL CHECK (evaluation_variant IN ('generator_only', 'generator_critic', 'critic')),
  generated_content JSONB,
  deterministic_results JSONB,
  critic_findings JSONB,
  reference_evaluation JSONB,
  human_evaluation JSONB,
  latency_ms INTEGER CHECK (latency_ms >= 0),
  token_usage JSONB,
  status VARCHAR(20) NOT NULL CHECK (status IN ('completed', 'failed', 'cancelled')),
  error_category VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (evaluation_run_id, evaluation_case_id, evaluation_variant)
);
