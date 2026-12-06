CREATE TABLE IF NOT EXISTS review_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  revision_id UUID
    REFERENCES question_revisions(id) ON DELETE SET NULL,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  previous_status VARCHAR(30) NOT NULL,
  new_status VARCHAR(30) NOT NULL
    CHECK (
      new_status IN (
        'pending_review',
        'in_review',
        'approved',
        'rejected',
        'changes_requested'
      )
    ),
  decision_action VARCHAR(30) NOT NULL
    CHECK (
      decision_action IN (
        'start_review',
        'approve',
        'reject',
        'request_changes',
        'reopen',
        'human_edit'
      )
    ),
  reason TEXT,
  notes TEXT,
  override_non_critical BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_review_decisions_question_created
ON review_decisions(question_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_review_decisions_user_created
ON review_decisions(user_id, created_at DESC);
