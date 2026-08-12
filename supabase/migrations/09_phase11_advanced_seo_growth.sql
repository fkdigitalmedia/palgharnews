-- ================================================================
-- PALGHAR KHABAR - PHASE 11 ADVANCED SEO & ORGANIC GROWTH MIGRATION
-- Migration: 09_phase11_advanced_seo_growth.sql
-- ================================================================

-- 1. Topics Table (Section 2)
CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Initial Core Topics
INSERT INTO topics (name, slug, description, seo_title, seo_description) VALUES
  ('Artificial Intelligence', 'artificial-intelligence', 'News, breakthroughs, and analysis on AI, machine learning, and LLMs.', 'Artificial Intelligence News & Updates | Palghar Khabar', 'Latest AI news, research, models, and industry updates.'),
  ('Infrastructure & Transit', 'infrastructure-transit', 'Highways, railways, bullet train, and urban transport projects in Palghar and Maharashtra.', 'Palghar Infrastructure & Transit News', 'Palghar transit news, bullet train progress, and road projects.'),
  ('Indian Politics & Policy', 'indian-politics', 'State, regional, and national policy news and governance updates.', 'Indian Politics & Governance | Palghar Khabar', 'Political updates, legislative news, and public policy coverage.'),
  ('Technology & Security', 'technology-security', 'Cybersecurity, software, devices, and digital privacy news.', 'Tech & Security Updates', 'Digital security news, tech developments, and online privacy.')
ON CONFLICT (slug) DO NOTHING;

-- 2. Article Topics Junction Table (Section 3)
CREATE TABLE IF NOT EXISTS article_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_article_topic UNIQUE (article_id, topic_id)
);

-- 3. Internal Link Suggestions Table (Section 10 & 11)
CREATE TABLE IF NOT EXISTS internal_link_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  target_article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  suggested_anchor TEXT NOT NULL,
  relevance_score NUMERIC(4,2) NOT NULL DEFAULT 0.85,
  status VARCHAR(20) NOT NULL DEFAULT 'SUGGESTED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tracked Stories (Clustering & Timelines) (Section 32 & 33)
CREATE TABLE IF NOT EXISTS tracked_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS story_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID REFERENCES tracked_stories(id) ON DELETE CASCADE,
  article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
  update_title TEXT NOT NULL,
  update_summary TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Redirects Management Table (Section 38)
CREATE TABLE IF NOT EXISTS redirects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  old_path TEXT UNIQUE NOT NULL,
  new_path TEXT NOT NULL,
  status_code INT NOT NULL DEFAULT 301,
  created_by TEXT DEFAULT 'Admin System',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Content Editorial Ideas & Planning Table (Section 44)
CREATE TABLE IF NOT EXISTS content_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  notes TEXT,
  priority VARCHAR(10) NOT NULL DEFAULT 'MEDIUM',
  status VARCHAR(20) NOT NULL DEFAULT 'IDEA',
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing
CREATE INDEX IF NOT EXISTS idx_topics_slug ON topics(slug);
CREATE INDEX IF NOT EXISTS idx_article_topics_art ON article_topics(article_id);
CREATE INDEX IF NOT EXISTS idx_article_topics_top ON article_topics(topic_id);
CREATE INDEX IF NOT EXISTS idx_redirects_old ON redirects(old_path);
CREATE INDEX IF NOT EXISTS idx_tracked_stories_slug ON tracked_stories(slug);

-- RLS Policies
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_link_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracked_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active topics" ON topics FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read article_topics" ON article_topics FOR SELECT USING (TRUE);
CREATE POLICY "Public read tracked_stories" ON tracked_stories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read story_updates" ON story_updates FOR SELECT USING (TRUE);
CREATE POLICY "Public read redirects" ON redirects FOR SELECT USING (TRUE);

CREATE POLICY "Admin full access topics" ON topics FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access article_topics" ON article_topics FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access internal_link_suggestions" ON internal_link_suggestions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access tracked_stories" ON tracked_stories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access story_updates" ON story_updates FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access redirects" ON redirects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access content_ideas" ON content_ideas FOR ALL USING (auth.role() = 'authenticated');
