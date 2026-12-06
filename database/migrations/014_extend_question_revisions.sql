ALTER TABLE question_revisions
DROP CONSTRAINT IF EXISTS question_revisions_revision_origin_check;

ALTER TABLE question_revisions
DROP CONSTRAINT IF EXISTS chk_question_revisions_origin;

ALTER TABLE question_revisions
ADD CONSTRAINT chk_question_revisions_origin
CHECK (
  revision_origin IN (
    'initial_generation',
    'ai_regeneration',
    'human_edit'
  )
);

ALTER TABLE question_revisions
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE question_revisions
ADD COLUMN IF NOT EXISTS edit_reason TEXT;
