CREATE TABLE IF NOT EXISTS generation_source_snapshots (
  batch_id UUID PRIMARY KEY
    REFERENCES generation_batches(id) ON DELETE CASCADE,
  document_title VARCHAR(200) NOT NULL,
  document_version INTEGER NOT NULL CHECK (document_version >= 1),
  source_content TEXT NOT NULL,
  source_sections JSONB NOT NULL,
  source_content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
