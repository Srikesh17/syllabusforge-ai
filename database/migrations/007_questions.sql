CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL
    REFERENCES generation_batches(id) ON DELETE CASCADE,
  question_type VARCHAR(20) NOT NULL
    CHECK (question_type IN ('mcq', 'debugging')),
  question_text TEXT NOT NULL,
  difficulty VARCHAR(20) NOT NULL
    CHECK (difficulty IN ('easy', 'medium', 'hard')),
  bloom_level VARCHAR(30) NOT NULL
    CHECK (bloom_level IN (
      'remember',
      'understand',
      'apply',
      'analyze',
      'evaluate',
      'create'
    )),
  topic VARCHAR(150),
  tags TEXT[] NOT NULL DEFAULT '{}',
  question_data JSONB NOT NULL,
  explanation TEXT NOT NULL,
  source_evidence JSONB NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'generated'
    CHECK (status IN ('generated')),
  position INTEGER NOT NULL CHECK (position >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (batch_id, position)
);

CREATE INDEX IF NOT EXISTS idx_questions_batch
ON questions(batch_id);

CREATE INDEX IF NOT EXISTS idx_questions_difficulty
ON questions(difficulty);

CREATE INDEX IF NOT EXISTS idx_questions_bloom_level
ON questions(bloom_level);

CREATE INDEX IF NOT EXISTS idx_questions_type
ON questions(question_type);
