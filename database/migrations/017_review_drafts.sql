CREATE TABLE IF NOT EXISTS review_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  base_revision_id UUID NOT NULL
    REFERENCES question_revisions(id) ON DELETE CASCADE,
  draft_snapshot JSONB NOT NULL,
  edit_reason TEXT,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_review_drafts_user_updated
ON review_drafts(user_id, updated_at DESC);
