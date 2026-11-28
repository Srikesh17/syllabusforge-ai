CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY
    REFERENCES users(id) ON DELETE CASCADE,
  organization VARCHAR(150),
  designation VARCHAR(100),
  specialization VARCHAR(100),
  bio TEXT,
  avatar_url TEXT,
  timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
