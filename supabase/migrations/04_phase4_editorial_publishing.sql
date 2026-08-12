-- ================================================================
-- PALGHAR KHABAR - PHASE 4 EDITORIAL & PUBLISHING WORKFLOW MIGRATION
-- Migration: 04_phase4_editorial_publishing.sql
-- ================================================================

-- Create Types if absent
DO $$ BEGIN
  CREATE TYPE version_source_enum AS ENUM ('AI', 'EDITOR', 'SYSTEM');
  CREATE TYPE scheduled_status_enum AS ENUM ('PENDING', 'PUBLISHED', 'CANCELLED', 'FAILED');
  CREATE TYPE publishing_action_enum AS ENUM (
    'PUBLISH', 'UNPUBLISH', 'SCHEDULE', 'RESCHEDULE', 'ARCHIVE', 'RESTORE', 'APPROVE', 'REJECT'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. Authors Table
CREATE TABLE IF NOT EXISTS authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  bio TEXT,
  avatar_url TEXT,
  email TEXT NOT NULL UNIQUE,
  role user_role NOT NULL DEFAULT 'author',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Article Versions Table
CREATE TABLE IF NOT EXISTS article_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  version_number INT NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  seo_title TEXT,
  meta_description TEXT,
  created_by TEXT DEFAULT 'Editor',
  source_type version_source_enum NOT NULL DEFAULT 'EDITOR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Scheduled Posts Table
CREATE TABLE IF NOT EXISTS scheduled_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  status scheduled_status_enum NOT NULL DEFAULT 'PENDING',
  created_by TEXT DEFAULT 'Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ,
  error_message TEXT
);

-- 4. Publishing Logs Table
CREATE TABLE IF NOT EXISTS publishing_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  action publishing_action_enum NOT NULL,
  status TEXT NOT NULL DEFAULT 'SUCCESS',
  performed_by TEXT DEFAULT 'System',
  scheduled_post_id UUID REFERENCES scheduled_posts(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Slug Redirects Table
CREATE TABLE IF NOT EXISTS slug_redirects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  old_slug TEXT NOT NULL UNIQUE,
  new_slug TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Publishing Settings Table (Singleton Constraint)
CREATE TABLE IF NOT EXISTS publishing_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000002'::uuid,
  require_approval BOOLEAN NOT NULL DEFAULT TRUE,
  default_author_id UUID REFERENCES authors(id) ON DELETE SET NULL,
  default_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  allow_scheduling BOOLEAN NOT NULL DEFAULT TRUE,
  require_source_attribution BOOLEAN NOT NULL DEFAULT TRUE,
  require_featured_image BOOLEAN NOT NULL DEFAULT FALSE,
  require_seo_metadata BOOLEAN NOT NULL DEFAULT FALSE,
  default_timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_publishing_settings CHECK (id = '00000000-0000-0000-0000-000000000002'::uuid)
);

-- Seed Singleton Publishing Settings Row if absent
INSERT INTO publishing_settings (id, require_approval, allow_scheduling, require_source_attribution)
VALUES ('00000000-0000-0000-0000-000000000002'::uuid, TRUE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7. Extend Articles Table for Phase 4 Requirements
ALTER TABLE articles ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES authors(id) ON DELETE SET NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS approved_by TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS rejected_by TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS deleted_by TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS caption TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS robots TEXT DEFAULT 'index, follow';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS og_title TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS og_description TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS og_image TEXT;

-- Database Indexes for high performance
CREATE INDEX IF NOT EXISTS idx_article_versions_article ON article_versions(article_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_status ON scheduled_posts(status, scheduled_for ASC);
CREATE INDEX IF NOT EXISTS idx_publishing_logs_article ON publishing_logs(article_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_slug_redirects_old ON slug_redirects(old_slug);
CREATE INDEX IF NOT EXISTS idx_articles_author ON articles(author_id);
CREATE INDEX IF NOT EXISTS idx_articles_deleted_at ON articles(deleted_at);

-- Row Level Security (RLS)
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE publishing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE slug_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE publishing_settings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public authors read" ON authors FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admin full access authors" ON authors FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access article_versions" ON article_versions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access scheduled_posts" ON scheduled_posts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access publishing_logs" ON publishing_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Public slug_redirects read" ON slug_redirects FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access slug_redirects" ON slug_redirects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access publishing_settings" ON publishing_settings FOR ALL USING (auth.role() = 'authenticated');
