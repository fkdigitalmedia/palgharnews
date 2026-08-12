-- ================================================================
-- PALGHAR KHABAR - PHASE 7 ADSENSE & MONETIZATION MIGRATION
-- Migration: 06_phase7_adsense_monetization.sql
-- ================================================================

-- 1. Create/Update Singleton AdSense Settings Table
CREATE TABLE IF NOT EXISTS adsense_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000004'::uuid,
  publisher_id TEXT NOT NULL DEFAULT '',
  verification_code TEXT DEFAULT '',
  adsense_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  global_ads_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  auto_ads_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'NOT_CONFIGURED',
  max_article_ads INT NOT NULL DEFAULT 3,
  max_homepage_ads INT NOT NULL DEFAULT 3,
  max_category_ads INT NOT NULL DEFAULT 2,
  consent_required BOOLEAN NOT NULL DEFAULT FALSE,
  consent_mode VARCHAR(20) NOT NULL DEFAULT 'EEA_UK',
  privacy_region_configuration TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_adsense_settings CHECK (id = '00000000-0000-0000-0000-000000000004'::uuid)
);

-- Seed Singleton Row if absent
INSERT INTO adsense_settings (id, publisher_id, adsense_enabled, global_ads_enabled, status)
VALUES (
  '00000000-0000-0000-0000-000000000004'::uuid,
  '',
  FALSE,
  FALSE,
  'NOT_CONFIGURED'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Ad Placements Table
CREATE TABLE IF NOT EXISTS ad_placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  placement_type VARCHAR(20) NOT NULL DEFAULT 'RESPONSIVE',
  ad_slot_id TEXT DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  show_on_mobile BOOLEAN NOT NULL DEFAULT TRUE,
  show_on_desktop BOOLEAN NOT NULL DEFAULT TRUE,
  priority INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Default Placements (disabled by default)
INSERT INTO ad_placements (name, slug, description, placement_type, ad_slot_id, is_enabled, show_on_mobile, show_on_desktop, priority)
VALUES
  ('Header Placement', 'HEADER', 'Top banner placement rendered above main site navigation header', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 1),
  ('Homepage Top', 'HOMEPAGE_TOP', 'Homepage banner placement directly below hero news section', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 2),
  ('Homepage Middle', 'HOMEPAGE_MIDDLE', 'Homepage interstitial banner between latest news grids', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 3),
  ('Homepage Bottom', 'HOMEPAGE_BOTTOM', 'Homepage bottom banner placement above site footer', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 4),
  ('Category Top', 'CATEGORY_TOP', 'Category page header banner placement', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 5),
  ('Category Middle', 'CATEGORY_MIDDLE', 'Category page mid-feed placement', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 6),
  ('Article Top', 'ARTICLE_TOP', 'Article detail page placement below title and excerpt', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 7),
  ('Article Middle', 'ARTICLE_MIDDLE', 'Article detail page placement inside article content body', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 8),
  ('Article Bottom', 'ARTICLE_BOTTOM', 'Article detail page placement at end of content body', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 9),
  ('Sidebar Sticky', 'SIDEBAR', 'Desktop sidebar vertical ad placement', 'DISPLAY', '', FALSE, FALSE, TRUE, 10),
  ('In-Feed Interstitial', 'IN_FEED', 'Native ad card rendered inside article feed streams', 'IN_FEED', '', FALSE, TRUE, TRUE, 11),
  ('Footer Banner', 'FOOTER', 'Bottom site-wide banner placement above footer', 'RESPONSIVE', '', FALSE, TRUE, TRUE, 12)
ON CONFLICT (slug) DO NOTHING;

-- 3. Extend Articles Table for Article-Level Ad Control
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ads_enabled BOOLEAN DEFAULT NULL;

-- Row Level Security (RLS)
ALTER TABLE adsense_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_placements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public adsense_settings read" ON adsense_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access adsense_settings" ON adsense_settings FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public ad_placements read" ON ad_placements FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access ad_placements" ON ad_placements FOR ALL USING (auth.role() = 'authenticated');
