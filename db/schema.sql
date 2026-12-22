-- Blog schema. Safe to run more than once.

CREATE TABLE IF NOT EXISTS posts (
  id               SERIAL PRIMARY KEY,
  slug             TEXT NOT NULL UNIQUE,
  title            TEXT NOT NULL,
  excerpt          TEXT NOT NULL DEFAULT '',
  content_html     TEXT NOT NULL DEFAULT '',
  cover_image      TEXT,
  topic            TEXT,
  tags             TEXT[] NOT NULL DEFAULT '{}',
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  featured         BOOLEAN NOT NULL DEFAULT FALSE,
  external_url     TEXT,
  meta_description TEXT NOT NULL DEFAULT '',
  spark            JSONB,                      -- { claim, figure, measures, takeaway }
  poll             JSONB,                      -- { question, options: [a, b, c] }
  sources          JSONB NOT NULL DEFAULT '[]', -- [{ claim, source, url, checked }]
  change_note      TEXT,
  reading_minutes  INTEGER NOT NULL DEFAULT 1,
  published_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by       TEXT,                       -- admin email that created the post
  updated_by       TEXT                        -- admin email that last saved it
);

-- Added after launch; harmless if the columns already exist.
ALTER TABLE posts ADD COLUMN IF NOT EXISTS created_by TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_by TEXT;

CREATE INDEX IF NOT EXISTS posts_status_published_idx ON posts (status, published_at DESC);
CREATE INDEX IF NOT EXISTS posts_topic_idx ON posts (topic);
CREATE INDEX IF NOT EXISTS posts_tags_idx ON posts USING GIN (tags);

-- Topics, managed from /admin/topics. The slug never changes once created, so
-- links to topic pages keep working after a rename.
CREATE TABLE IF NOT EXISTS topics (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by  TEXT,
  updated_by  TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS topics_name_lower_idx ON topics (LOWER(name));

-- The starting topics (also in lib/blog/topics.ts).
INSERT INTO topics (slug, name, position) VALUES
  ('tax-updates', 'Tax Updates', 1),
  ('vat', 'VAT', 2),
  ('bookkeeping', 'Bookkeeping', 3),
  ('small-business-finance', 'Small Business Finance', 4),
  ('uk-and-ireland', 'UK & Ireland', 5)
ON CONFLICT (slug) DO NOTHING;

-- A post's topic must exist; a topic in use cannot be deleted.
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_topic_fkey') THEN ALTER TABLE posts ADD CONSTRAINT posts_topic_fkey FOREIGN KEY (topic) REFERENCES topics (slug) ON DELETE RESTRICT; END IF; END $$;

-- Comments. Readers' comments wait for approval ("pending"); admins approve,
-- mark as spam or delete them. Replies point at the top-level comment they sit
-- under (parent_id) and name the person they answer (reply_to_name).
ALTER TABLE posts ADD COLUMN IF NOT EXISTS comments_open BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS comments (
  id             SERIAL PRIMARY KEY,
  post_id        INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  parent_id      INTEGER REFERENCES comments (id) ON DELETE CASCADE,
  reply_to_name  TEXT,
  author_name    TEXT NOT NULL,
  author_email   TEXT NOT NULL,                -- never shown publicly
  body           TEXT NOT NULL,                -- plain text
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'spam')),
  is_author      BOOLEAN NOT NULL DEFAULT FALSE, -- written by an admin from the admin area
  admin_email    TEXT,                         -- which admin wrote it (when is_author)
  ip_hash        TEXT,                         -- salted hash, for rate limiting only
  user_agent     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  moderated_at   TIMESTAMPTZ,
  moderated_by   TEXT
);

CREATE INDEX IF NOT EXISTS comments_post_idx ON comments (post_id, status, created_at);
CREATE INDEX IF NOT EXISTS comments_status_idx ON comments (status, created_at DESC);
CREATE INDEX IF NOT EXISTS comments_ip_idx ON comments (ip_hash, created_at DESC);

-- Admin passwords set from the site (change password / forgot password). An admin without a row here signs in
-- with ADMIN_PASSWORD from the environment; once they set a password, this row takes over. Delete the row to go
-- back to the environment password.
CREATE TABLE IF NOT EXISTS admin_passwords (
  email          TEXT PRIMARY KEY,
  password_hash  TEXT NOT NULL,              -- scrypt$<salt>$<hash>, both base64url
  changed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One-time password reset links. Only a SHA-256 of the token is stored, so a database leak can't be used to reset.
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash  TEXT PRIMARY KEY,
  email       TEXT NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  used_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS password_resets_email_idx ON password_resets (email, created_at);
