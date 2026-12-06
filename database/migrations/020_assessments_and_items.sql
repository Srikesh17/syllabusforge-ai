CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  subject VARCHAR(150) NOT NULL DEFAULT '',
  target_audience VARCHAR(150) NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  latest_published_version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_user_updated
ON assessments(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS assessment_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL
    REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK (position >= 1),
  marks NUMERIC(6, 2) NOT NULL DEFAULT 1.00 CHECK (marks >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assessment_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_assessment_items_assessment_pos
ON assessment_items(assessment_id, position ASC);
