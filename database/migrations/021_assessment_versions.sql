CREATE TABLE IF NOT EXISTS assessment_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL
    REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK (version_number >= 1),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  subject VARCHAR(150) NOT NULL DEFAULT '',
  target_audience VARCHAR(150) NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  question_count INTEGER NOT NULL CHECK (question_count >= 1),
  total_marks NUMERIC(8, 2) NOT NULL CHECK (total_marks >= 0),
  composition_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assessment_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_assessment_versions_user_published
ON assessment_versions(user_id, published_at DESC);

CREATE TABLE IF NOT EXISTS assessment_version_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_version_id UUID NOT NULL
    REFERENCES assessment_versions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE RESTRICT,
  question_revision_id UUID NOT NULL
    REFERENCES question_revisions(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL CHECK (position >= 1),
  marks NUMERIC(6, 2) NOT NULL CHECK (marks >= 0),
  question_snapshot JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assessment_version_items_ver_pos
ON assessment_version_items(assessment_version_id, position ASC);
