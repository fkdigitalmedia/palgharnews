-- ================================================================
-- PALGHAR KHABAR - PHASE 9 AUTOMATION, MULTILINGUAL & DISTRIBUTION MIGRATION
-- Migration: 08_phase9_automation_multilingual.sql
-- ================================================================

-- 1. Automation Settings Table (Singleton Pattern)
CREATE TABLE IF NOT EXISTS automation_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000007'::uuid,
  global_automation_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  auto_ai_processing BOOLEAN NOT NULL DEFAULT FALSE,
  auto_publish BOOLEAN NOT NULL DEFAULT FALSE,
  max_articles_per_hour INT NOT NULL DEFAULT 5,
  max_articles_per_day INT NOT NULL DEFAULT 20,
  daily_ai_budget NUMERIC(10,2) NOT NULL DEFAULT 10.00,
  monthly_ai_budget NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  telegram_bot_token TEXT DEFAULT '',
  telegram_channel_id TEXT DEFAULT '',
  telegram_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_automation_settings CHECK (id = '00000000-0000-0000-0000-000000000007'::uuid)
);

INSERT INTO automation_settings (id, global_automation_enabled, auto_publish)
VALUES ('00000000-0000-0000-0000-000000000007'::uuid, FALSE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- 2. Add Trusted Source Column to Sources
ALTER TABLE sources ADD COLUMN IF NOT EXISTS trusted_for_automation BOOLEAN NOT NULL DEFAULT FALSE;

-- 3. Automation Rules Table
CREATE TABLE IF NOT EXISTS automation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  rule_type VARCHAR(50) NOT NULL DEFAULT 'PROCESSING',
  conditions JSONB NOT NULL DEFAULT '[]'::jsonb,
  actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  priority INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Automation Logs Table
CREATE TABLE IF NOT EXISTS automation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT,
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Languages Table
CREATE TABLE IF NOT EXISTS languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  native_name VARCHAR(50) NOT NULL,
  direction VARCHAR(5) NOT NULL DEFAULT 'LTR',
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Initial Languages (Section 10 & 11)
INSERT INTO languages (name, code, native_name, direction, is_enabled, is_default) VALUES
  ('English', 'en', 'English', 'LTR', TRUE, TRUE),
  ('Hindi', 'hi', 'हिंदी', 'LTR', TRUE, FALSE),
  ('Marathi', 'mr', 'मराठी', 'LTR', TRUE, FALSE),
  ('Gujarati', 'gu', 'ગુજરાતી', 'LTR', FALSE, FALSE),
  ('Bengali', 'bn', 'বাংলা', 'LTR', FALSE, FALSE),
  ('Tamil', 'ta', 'தமிழ்', 'LTR', FALSE, FALSE),
  ('Telugu', 'te', 'తెలుగు', 'LTR', FALSE, FALSE),
  ('Punjabi', 'pa', 'ਪੰਜਾਬੀ', 'LTR', FALSE, FALSE),
  ('Urdu', 'ur', 'اردو', 'RTL', FALSE, FALSE)
ON CONFLICT (code) DO NOTHING;

-- 6. Article Translations Table (Section 12)
CREATE TABLE IF NOT EXISTS article_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  seo_title TEXT,
  meta_description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  translated_by TEXT DEFAULT 'AI Engine',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_article_language UNIQUE (article_id, language_id)
);

-- 7. Social Posts Queue Table (Section 24)
CREATE TABLE IF NOT EXISTS social_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  platform VARCHAR(30) NOT NULL,
  content TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Content Distribution Logs Table (Section 34 & 35 Idempotency)
CREATE TABLE IF NOT EXISTS distribution_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  platform VARCHAR(30) NOT NULL,
  action VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
  external_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing
CREATE INDEX IF NOT EXISTS idx_article_translations_art ON article_translations(article_id);
CREATE INDEX IF NOT EXISTS idx_article_translations_lang ON article_translations(language_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_art_plat ON social_posts(article_id, platform);
CREATE INDEX IF NOT EXISTS idx_distribution_logs_idem ON distribution_logs(article_id, platform);

-- Row Level Security (RLS)
ALTER TABLE automation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE distribution_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read languages" ON languages FOR SELECT USING (TRUE);
CREATE POLICY "Public read article_translations" ON article_translations FOR SELECT USING (status = 'PUBLISHED');

CREATE POLICY "Admin full access automation_settings" ON automation_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access automation_rules" ON automation_rules FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access automation_logs" ON automation_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access languages" ON languages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access article_translations" ON article_translations FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access social_posts" ON social_posts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access distribution_logs" ON distribution_logs FOR ALL USING (auth.role() = 'authenticated');
