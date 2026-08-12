-- ================================================================
-- PALGHAR KHABAR - PHASE 6 ADVANCED SEO & INDEXING MIGRATION
-- Migration: 05_phase6_seo_infrastructure.sql
-- ================================================================

-- 1. SEO Settings Table (Singleton Pattern)
CREATE TABLE IF NOT EXISTS seo_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000003'::uuid,
  site_title TEXT NOT NULL DEFAULT 'Palghar Khabar',
  site_description TEXT NOT NULL DEFAULT 'Independent Digital News & AI Publishing Platform',
  default_meta_title TEXT NOT NULL DEFAULT 'Palghar Khabar - Real-Time News & Analysis',
  default_meta_description TEXT NOT NULL DEFAULT 'Stay informed with verified breaking news, regional updates, technology, and business coverage.',
  default_og_image TEXT NOT NULL DEFAULT 'https://palgharkhabar.com/default-og.jpg',
  twitter_handle TEXT NOT NULL DEFAULT '@palgharkhabar',
  organization_name TEXT NOT NULL DEFAULT 'Palghar Khabar Digital Media',
  organization_logo TEXT NOT NULL DEFAULT 'https://palgharkhabar.com/logo.png',
  canonical_base_url TEXT NOT NULL DEFAULT 'https://palgharkhabar.com',
  robots_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sitemap_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  rss_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  google_search_console_verification TEXT DEFAULT '',
  bing_verification TEXT DEFAULT '',
  title_template_homepage TEXT NOT NULL DEFAULT '{site_name} | Real-Time News & Analysis',
  title_template_category TEXT NOT NULL DEFAULT '{category_name} News | {site_name}',
  title_template_article TEXT NOT NULL DEFAULT '{article_title} | {site_name}',
  title_template_author TEXT NOT NULL DEFAULT '{author_name} | {site_name}',
  title_template_tag TEXT NOT NULL DEFAULT '{tag_name} News | {site_name}',
  robots_txt_content TEXT NOT NULL DEFAULT 'User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /internal/
Disallow: /private/

Sitemap: https://palgharkhabar.com/sitemap.xml',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_seo_settings CHECK (id = '00000000-0000-0000-0000-000000000003'::uuid)
);

-- Seed Singleton Row if absent
INSERT INTO seo_settings (id, site_title, canonical_base_url)
VALUES (
  '00000000-0000-0000-0000-000000000003'::uuid,
  'Palghar Khabar',
  'https://palgharkhabar.com'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Extend Articles Table for Phase 6 SEO Fields
ALTER TABLE articles ADD COLUMN IF NOT EXISTS robots_index VARCHAR(10) DEFAULT 'index';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS robots_follow VARCHAR(10) DEFAULT 'follow';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS twitter_title TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS twitter_description TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS twitter_image TEXT;

-- Row Level Security (RLS)
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public seo_settings read" ON seo_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access seo_settings" ON seo_settings FOR ALL USING (auth.role() = 'authenticated');
