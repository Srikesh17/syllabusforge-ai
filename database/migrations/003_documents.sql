CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  subject VARCHAR(120),
  topic VARCHAR(150),
  content TEXT NOT NULL DEFAULT '',
  learning_objectives TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'ready', 'archived')),
  version INTEGER NOT NULL DEFAULT 1
    CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_user_updated
ON documents(user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_documents_user_status
ON documents(user_id, status);

CREATE INDEX IF NOT EXISTS idx_documents_tags
ON documents USING GIN(tags);
