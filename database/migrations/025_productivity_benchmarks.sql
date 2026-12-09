CREATE TABLE IF NOT EXISTS productivity_benchmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  benchmark_group_id UUID NOT NULL,
  workflow_type VARCHAR(20) NOT NULL CHECK (workflow_type IN ('manual', 'ai_assisted')),
  source_snapshot_id UUID,
  task_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  requested_question_count INTEGER NOT NULL CHECK (requested_question_count >= 1),
  approved_question_count INTEGER NOT NULL DEFAULT 0 CHECK (approved_question_count >= 0),
  active_duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (active_duration_seconds >= 0),
  elapsed_duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (elapsed_duration_seconds >= 0),
  measurement_method VARCHAR(30) NOT NULL DEFAULT 'instrumented' CHECK (measurement_method IN ('instrumented', 'self_reported')),
  quality_evaluation JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'completed')),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_productivity_benchmarks_user ON productivity_benchmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_productivity_benchmarks_group ON productivity_benchmarks(benchmark_group_id);
