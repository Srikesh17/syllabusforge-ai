CREATE TABLE IF NOT EXISTS question_review_states (
  question_id UUID PRIMARY KEY
    REFERENCES questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  review_status VARCHAR(30) NOT NULL DEFAULT 'pending_review'
    CHECK (
      review_status IN (
        'pending_review',
        'in_review',
        'approved',
        'rejected',
        'changes_requested'
      )
    ),
  approved_revision_id UUID
    REFERENCES question_revisions(id) ON DELETE SET NULL,
  reviewed_by UUID
    REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_notes TEXT,
  rejection_reason TEXT,
  has_human_edits BOOLEAN NOT NULL DEFAULT FALSE,
  active_review_seconds INTEGER NOT NULL DEFAULT 0 CHECK (active_review_seconds >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_question_review_states_user_status
ON question_review_states(user_id, review_status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_question_review_states_approved_rev
ON question_review_states(approved_revision_id);

INSERT INTO question_review_states (question_id, user_id, review_status)
SELECT q.id, gb.user_id, 'pending_review'
FROM questions q
INNER JOIN generation_batches gb ON gb.id = q.batch_id
WHERE NOT EXISTS (
  SELECT 1 FROM question_review_states qrs
  WHERE qrs.question_id = q.id
);
