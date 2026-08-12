-- ================================================================
-- PALGHAR KHABAR - PHASE 2 SOURCES & ARTICLES MIGRATION
-- ================================================================

-- Create Types
DO $$ BEGIN
  CREATE TYPE source_type_enum AS ENUM ('RSS', 'ATOM', 'JSON_API');
  CREATE TYPE health_status_enum AS ENUM ('HEALTHY', 'WARNING', 'FAILED');
  CREATE TYPE article_status_enum AS ENUM (
    'IMPORTED', 'PROCESSING', 'AI_DRAFT', 'PENDING_REVIEW', 
    'APPROVED', 'SCHEDULED', 'PUBLISHED', 'REJECTED', 'ARCHIVED', 'FAILED'
  );
  CREATE TYPE duplicate_status_enum AS ENUM ('UNIQUE', 'POSSIBLE_DUPLICATE', 'DUPLICATE');
  CREATE TYPE feed_log_status_enum AS ENUM ('SUCCESS', 'PARTIAL', 'FAILED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. Sources Table
CREATE TABLE IF NOT EXISTS sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  feed_url TEXT NOT NULL,
  source_type source_type_enum NOT NULL DEFAULT 'RSS',
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  country VARCHAR(10) NOT NULL DEFAULT 'IN',
  default_category_id UUID,
  attribution_text TEXT NOT NULL,
  fetch_interval INT NOT NULL DEFAULT 15, -- minutes: 15, 30, 60, 180, 360, 720, 1440
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  ai_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  auto_publish_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  health_status health_status_enum NOT NULL DEFAULT 'HEALTHY',
  last_fetched_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  last_error_at TIMESTAMPTZ,
  last_error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  original_title TEXT NOT NULL,
  original_description TEXT,
  original_content TEXT,
  external_url TEXT NOT NULL UNIQUE,
  external_id TEXT,
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  category_id UUID,
  author_name TEXT DEFAULT 'Palghar News Desk',
  featured_image_url TEXT,
  status article_status_enum NOT NULL DEFAULT 'IMPORTED',
  duplicate_status duplicate_status_enum NOT NULL DEFAULT 'UNIQUE',
  matched_article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Article Sources Junction Table (Multi-Source Story Coverage)
CREATE TABLE IF NOT EXISTS article_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  external_url TEXT NOT NULL,
  external_id TEXT,
  source_title TEXT NOT NULL,
  source_published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Feed Logs Table
CREATE TABLE IF NOT EXISTS feed_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status feed_log_status_enum NOT NULL DEFAULT 'SUCCESS',
  items_found INT NOT NULL DEFAULT 0,
  items_imported INT NOT NULL DEFAULT 0,
  duplicates_found INT NOT NULL DEFAULT 0,
  items_skipped INT NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Database Indexes for high-performance querying
CREATE INDEX IF NOT EXISTS idx_articles_source_id ON articles(source_id);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_duplicate_status ON articles(duplicate_status);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_imported_at ON articles(imported_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_external_url ON articles(external_url);

CREATE INDEX IF NOT EXISTS idx_article_sources_source_id ON article_sources(source_id);
CREATE INDEX IF NOT EXISTS idx_article_sources_ext_id ON article_sources(external_id);

CREATE INDEX IF NOT EXISTS idx_sources_active ON sources(is_active);
CREATE INDEX IF NOT EXISTS idx_sources_last_fetched ON sources(last_fetched_at);
CREATE INDEX IF NOT EXISTS idx_feed_logs_source ON feed_logs(source_id, created_at DESC);

-- Enable RLS
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public articles read" ON articles FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Admin full articles access" ON articles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full sources access" ON sources FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full article_sources access" ON article_sources FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full feed_logs access" ON feed_logs FOR ALL USING (auth.role() = 'authenticated');
