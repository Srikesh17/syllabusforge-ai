CREATE TABLE IF NOT EXISTS assessment_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_version_id UUID NOT NULL
    REFERENCES assessment_versions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  export_format VARCHAR(10) NOT NULL
    CHECK (export_format IN ('pdf', 'csv', 'json')),
  export_variant VARCHAR(20) NOT NULL
    CHECK (export_variant IN ('student', 'educator')),
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size_bytes INTEGER NOT NULL DEFAULT 0 CHECK (file_size_bytes >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_assessment_exports_user_created
ON assessment_exports(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_assessment_exports_version
ON assessment_exports(assessment_version_id, created_at DESC);
