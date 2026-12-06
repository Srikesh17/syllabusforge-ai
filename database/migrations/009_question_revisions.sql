CREATE TABLE IF NOT EXISTS question_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  revision_number INTEGER NOT NULL CHECK (revision_number >= 1),
  parent_revision_id UUID
    REFERENCES question_revisions(id),
  revision_origin VARCHAR(30) NOT NULL
    CHECK (
      revision_origin IN (
        'initial_generation',
        'ai_regeneration'
      )
    ),
  content_snapshot JSONB NOT NULL,
  content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, revision_number)
);

CREATE INDEX IF NOT EXISTS idx_question_revisions_question_rev
ON question_revisions(question_id, revision_number DESC);

ALTER TABLE questions
ADD COLUMN IF NOT EXISTS active_revision_id UUID
REFERENCES question_revisions(id) ON DELETE SET NULL;

INSERT INTO question_revisions (
  question_id,
  revision_number,
  parent_revision_id,
  revision_origin,
  content_snapshot,
  content_hash
)
SELECT
  q.id,
  1,
  NULL,
  'initial_generation',
  jsonb_build_object(
    'questionType', q.question_type,
    'questionText', q.question_text,
    'difficulty', q.difficulty,
    'bloomLevel', q.bloom_level,
    'topic', q.topic,
    'tags', q.tags,
    'questionData', q.question_data,
    'explanation', q.explanation,
    'sourceEvidence', q.source_evidence
  ),
  md5(q.question_text || q.explanation)
FROM questions q
WHERE NOT EXISTS (
  SELECT 1 FROM question_revisions qr
  WHERE qr.question_id = q.id AND qr.revision_number = 1
);

UPDATE questions q
SET active_revision_id = qr.id
FROM question_revisions qr
WHERE qr.question_id = q.id
  AND qr.revision_number = 1
  AND q.active_revision_id IS NULL;
