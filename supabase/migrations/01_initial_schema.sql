-- ================================================================
-- PALGHAR KHABAR - AI NEWS PUBLISHING PLATFORM DATABASE SCHEMA
-- Migration: 01_initial_schema.sql
-- ================================================================

-- Create custom Types/Enums
CREATE TYPE user_role AS ENUM ('admin', 'editor', 'author');
CREATE TYPE source_type AS ENUM ('rss', 'atom', 'json_api');
CREATE TYPE article_status AS ENUM (
  'IMPORTED', 
  'PROCESSING', 
  'AI_DRAFT', 
  'PENDING_REVIEW', 
  'APPROVED', 
  'SCHEDULED', 
  'PUBLISHED', 
  'REJECTED', 
  'ARCHIVED', 
  'FAILED'
);
CREATE TYPE duplicate_status AS ENUM ('UNIQUE', 'POSSIBLE_DUPLICATE', 'DUPLICATE');
CREATE TYPE job_type AS ENUM (
  'FEED_FETCH', 
  'AI_PROCESS', 
  'DUPLICATE_CHECK', 
  'ARTICLE_PUBLISH', 
  'SITEMAP_UPDATE', 
  'RSS_UPDATE'
);
CREATE TYPE job_status AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- 1. Profiles Table (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  role user_role NOT NULL DEFAULT 'author',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tags Table
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Sources Table (RSS / Atom / API Sources)
CREATE TABLE IF NOT EXISTS sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  rss_url TEXT,
  api_url TEXT,
  source_type source_type NOT NULL DEFAULT 'rss',
  language VARCHAR(10) DEFAULT 'en',
  country VARCHAR(10) DEFAULT 'IN',
  default_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT TRUE,
  fetch_interval_minutes INT DEFAULT 15,
  attribution_text TEXT NOT NULL,
  ai_enabled BOOLEAN DEFAULT TRUE,
  auto_publish_enabled BOOLEAN DEFAULT FALSE,
  last_fetched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Source Feeds (Raw imported feed items)
CREATE TABLE IF NOT EXISTS source_feeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  external_id TEXT,
  external_url TEXT NOT NULL UNIQUE,
  original_title TEXT NOT NULL,
  original_description TEXT,
  original_content TEXT,
  original_pub_date TIMESTAMPTZ,
  original_author TEXT,
  original_image_url TEXT,
  raw_metadata JSONB DEFAULT '{}'::jsonb,
  duplicate_status duplicate_status DEFAULT 'UNIQUE',
  matched_article_id UUID,
  import_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Story Clusters
CREATE TABLE IF NOT EXISTS story_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  featured_image TEXT,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  source_id UUID REFERENCES sources(id) ON DELETE SET NULL,
  source_attribution TEXT,
  source_url TEXT,
  story_cluster_id UUID REFERENCES story_clusters(id) ON DELETE SET NULL,
  status article_status NOT NULL DEFAULT 'IMPORTED',
  duplicate_status duplicate_status DEFAULT 'UNIQUE',
  writing_mode VARCHAR(20) DEFAULT 'Standard',
  word_count INT DEFAULT 0,
  seo_title TEXT,
  meta_description TEXT,
  canonical_url TEXT,
  image_alt_text TEXT,
  is_featured BOOLEAN DEFAULT FALSE,
  is_breaking BOOLEAN DEFAULT FALSE,
  is_trending BOOLEAN DEFAULT FALSE,
  trending_score FLOAT DEFAULT 0.0,
  view_count INT DEFAULT 0,
  published_at TIMESTAMPTZ,
  scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Article Tags Junction
CREATE TABLE IF NOT EXISTS article_tags (
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);

-- 9. Article Sources Junction (for multi-source coverage)
CREATE TABLE IF NOT EXISTS article_sources (
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  source_feed_id UUID REFERENCES source_feeds(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, source_feed_id)
);

-- 10. AI Providers
CREATE TABLE IF NOT EXISTS ai_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- 'OpenAI', 'Gemini', 'OpenRouter', 'DeepSeek'
  api_key TEXT, -- Encrypted / stored server side
  is_enabled BOOLEAN DEFAULT TRUE,
  priority INT DEFAULT 1,
  default_model TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. AI Models
CREATE TABLE IF NOT EXISTS ai_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES ai_providers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  model_code TEXT NOT NULL,
  max_tokens INT DEFAULT 4096,
  temperature FLOAT DEFAULT 0.7,
  is_active BOOLEAN DEFAULT TRUE
);

-- 12. AI Prompts Manager
CREATE TABLE IF NOT EXISTS ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_type TEXT NOT NULL, -- 'Fact Extraction', 'News Rewrite', 'Breaking News', 'SEO', 'Summary', 'Headline'
  title TEXT NOT NULL,
  system_prompt TEXT NOT NULL,
  user_prompt_template TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. AI Jobs Log
CREATE TABLE IF NOT EXISTS ai_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
  provider_name TEXT NOT NULL,
  model_used TEXT NOT NULL,
  prompt_type TEXT NOT NULL,
  status VARCHAR(20) NOT NULL, -- 'SUCCESS', 'FAILED'
  error_message TEXT,
  input_tokens INT DEFAULT 0,
  output_tokens INT DEFAULT 0,
  cost_estimate NUMERIC(10, 6) DEFAULT 0,
  processing_time_ms INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Media Library
CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INT NOT NULL,
  alt_text TEXT,
  caption TEXT,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Scheduled Posts & Publishing Logs
CREATE TABLE IF NOT EXISTS publishing_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  action TEXT NOT NULL, -- 'PUBLISHED', 'SCHEDULED', 'UNPUBLISHED'
  performed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Site Settings & SEO Settings
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Monetization / AdSense Settings
CREATE TABLE IF NOT EXISTS adsense_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publisher_id TEXT,
  is_enabled BOOLEAN DEFAULT FALSE,
  auto_ads_enabled BOOLEAN DEFAULT FALSE,
  placements JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. Analytics Table
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  page_views INT DEFAULT 0,
  unique_visitors INT DEFAULT 0,
  view_date DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE(article_id, view_date)
);

-- 19. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_email TEXT,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. System Jobs Queue
CREATE TABLE IF NOT EXISTS system_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type job_type NOT NULL,
  status job_status NOT NULL DEFAULT 'PENDING',
  payload JSONB DEFAULT '{}'::jsonb,
  attempts INT DEFAULT 0,
  max_attempts INT DEFAULT 3,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_articles_status_pub ON articles(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_trending ON articles(is_trending, trending_score DESC);
CREATE INDEX IF NOT EXISTS idx_source_feeds_url ON source_feeds(external_url);
CREATE INDEX IF NOT EXISTS idx_sources_active ON sources(is_active);
CREATE INDEX IF NOT EXISTS idx_system_jobs_status ON system_jobs(status, created_at ASC);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Public READ for published content
CREATE POLICY "Public articles read" ON articles FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Public categories read" ON categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public tags read" ON tags FOR SELECT USING (TRUE);
CREATE POLICY "Public site_settings read" ON site_settings FOR SELECT USING (TRUE);

-- Authenticated Admin/Editor full access
CREATE POLICY "Admin/Editor full articles access" ON articles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin/Editor full categories access" ON categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin/Editor full tags access" ON tags FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin/Editor full sources access" ON sources FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin/Editor full settings access" ON site_settings FOR ALL USING (auth.role() = 'authenticated');
