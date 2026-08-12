-- ================================================================
-- PALGHAR KHABAR - PHASE 12 ADVANCED MONETIZATION & DIRECT ADVERTISING
-- Migration: 10_phase12_advanced_monetization.sql
-- ================================================================

-- 1. Ad Inventory Placements (Section 2)
CREATE TABLE IF NOT EXISTS ad_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  placement_type VARCHAR(50) NOT NULL,
  description TEXT,
  dimensions VARCHAR(50) DEFAULT '728x90',
  device VARCHAR(20) DEFAULT 'ALL',
  available BOOLEAN DEFAULT TRUE,
  base_price NUMERIC(10,2) DEFAULT 500,
  pricing_model VARCHAR(20) DEFAULT 'CPM',
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO ad_inventory (name, slug, placement_type, description, dimensions, device, base_price, pricing_model) VALUES
  ('Homepage Hero Top Leaderboard', 'homepage-hero', 'HEADER', 'Top banner above homepage content.', '728x90', 'DESKTOP', 1500, 'MONTHLY'),
  ('Homepage Feed In-Feed Native', 'homepage-feed', 'IN_FEED', 'Native ad card interspersed inside homepage news feed.', '300x250', 'ALL', 800, 'CPM'),
  ('Article Top Banner', 'article-top', 'HEADER', 'Prime banner positioned immediately below article title.', '728x90', 'ALL', 1200, 'CPM'),
  ('Article Middle Content', 'article-middle', 'IN_ARTICLE', 'In-content ad placement within article body.', '300x250', 'ALL', 1000, 'CPM'),
  ('Sidebar Sticky Banner', 'sidebar-sticky', 'SIDEBAR', 'Right sidebar sticky ad placement.', '300x600', 'DESKTOP', 1800, 'MONTHLY')
ON CONFLICT (slug) DO NOTHING;

-- 2. Advertisers Directory (Section 4)
CREATE TABLE IF NOT EXISTS advertisers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(150) NOT NULL,
  contact_name VARCHAR(100),
  email VARCHAR(150),
  website TEXT,
  phone VARCHAR(30),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Initial Direct Advertiser
INSERT INTO advertisers (id, company_name, contact_name, email, website, status) VALUES
  ('00000000-0000-0000-0000-000000000101', 'Vadhavan Port Logistics Corp', 'Rohan Mehta', 'rohan@vadhavanport.in', 'https://vadhavanport.in', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 3. Ad Campaigns (Section 5)
CREATE TABLE IF NOT EXISTS ad_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertiser_id UUID REFERENCES advertisers(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  budget NUMERIC(10,2) DEFAULT 0,
  pricing_model VARCHAR(20) DEFAULT 'MONTHLY',
  status VARCHAR(20) DEFAULT 'ACTIVE',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO ad_campaigns (id, advertiser_id, name, start_date, end_date, budget, pricing_model, status) VALUES
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000101', 'Vadhavan Infrastructure Drive 2026', NOW() - INTERVAL '5 days', NOW() + INTERVAL '25 days', 25000, 'MONTHLY', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 4. Campaign Inventory Reservation (Section 6)
CREATE TABLE IF NOT EXISTS campaign_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE CASCADE,
  inventory_id UUID REFERENCES ad_inventory(id) ON DELETE CASCADE,
  priority INT DEFAULT 1,
  CONSTRAINT unique_camp_inv UNIQUE (campaign_id, inventory_id)
);

-- 5. Direct Ad Creatives (Section 7 & 8)
CREATE TABLE IF NOT EXISTS ad_creatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  creative_type VARCHAR(20) DEFAULT 'IMAGE',
  image_url TEXT,
  destination_url TEXT NOT NULL,
  alt_text TEXT,
  html_content TEXT,
  status VARCHAR(20) DEFAULT 'APPROVED',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO ad_creatives (id, campaign_id, name, creative_type, destination_url, alt_text, status) VALUES
  ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000201', 'Vadhavan Port Logistics Banner', 'IMAGE', 'https://vadhavanport.in', 'Vadhavan Port Logistics Expansion Project', 'APPROVED')
ON CONFLICT (id) DO NOTHING;

-- 6. Ad Analytics Events (Section 13)
CREATE TABLE IF NOT EXISTS ad_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creative_id UUID REFERENCES ad_creatives(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE CASCADE,
  inventory_id UUID REFERENCES ad_inventory(id) ON DELETE SET NULL,
  event_type VARCHAR(20) NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Sponsored Articles (Section 16)
CREATE TABLE IF NOT EXISTS sponsored_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  advertiser_id UUID REFERENCES advertisers(id) ON DELETE SET NULL,
  sponsor_name VARCHAR(150) NOT NULL,
  sponsorship_label VARCHAR(50) DEFAULT 'Sponsored',
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE SET NULL,
  start_date TIMESTAMPTZ DEFAULT NOW(),
  end_date TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'PUBLISHED'
);

-- 8. Affiliate Links (Section 21 & 22)
CREATE TABLE IF NOT EXISTS affiliate_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant VARCHAR(100) NOT NULL,
  destination_url TEXT NOT NULL,
  affiliate_url TEXT NOT NULL,
  label VARCHAR(150) NOT NULL,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  click_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO affiliate_links (merchant, destination_url, affiliate_url, label) VALUES
  ('Amazon India', 'https://amazon.in/dp/example', 'https://amazon.in/dp/example?tag=palgharkhabar-21', 'Essential Disaster Prep Tools')
ON CONFLICT DO NOTHING;

-- 9. Newsletter Sponsorships (Section 26)
CREATE TABLE IF NOT EXISTS newsletter_sponsorships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_name VARCHAR(150) NOT NULL,
  campaign_name VARCHAR(150) NOT NULL,
  placement VARCHAR(50) DEFAULT 'Header',
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  creative_html TEXT,
  status VARCHAR(20) DEFAULT 'SCHEDULED',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Revenue Entries (Section 28)
CREATE TABLE IF NOT EXISTS revenue_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source VARCHAR(30) NOT NULL,
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO revenue_entries (source, amount, currency, notes) VALUES
  ('DIRECT_ADVERTISING', 25000, 'INR', 'Vadhavan Infrastructure Drive Campaign Payment'),
  ('ADSENSE', 4250, 'INR', 'Google AdSense Monthly Payout')
ON CONFLICT DO NOTHING;

-- 11. Advertiser Leads (Section 35)
CREATE TABLE IF NOT EXISTS advertiser_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  company VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  website TEXT,
  message TEXT,
  placement_interest VARCHAR(100),
  status VARCHAR(20) DEFAULT 'NEW',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexing
CREATE INDEX IF NOT EXISTS idx_ad_campaigns_dates ON ad_campaigns(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_ad_creatives_status ON ad_creatives(status);
CREATE INDEX IF NOT EXISTS idx_ad_events_creative ON ad_events(creative_id);
CREATE INDEX IF NOT EXISTS idx_revenue_entries_date ON revenue_entries(date);

-- RLS Policies
ALTER TABLE ad_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertisers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_creatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsored_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertiser_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read ad_inventory" ON ad_inventory FOR SELECT USING (status = 'ACTIVE');
CREATE POLICY "Public read ad_creatives" ON ad_creatives FOR SELECT USING (status = 'APPROVED');
CREATE POLICY "Public read sponsored_articles" ON sponsored_articles FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Public read affiliate_links" ON affiliate_links FOR SELECT USING (status = 'ACTIVE');

CREATE POLICY "Admin full access ad_inventory" ON ad_inventory FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access advertisers" ON advertisers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ad_campaigns" ON ad_campaigns FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access campaign_inventory" ON campaign_inventory FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ad_creatives" ON ad_creatives FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ad_events" ON ad_events FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access sponsored_articles" ON sponsored_articles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access affiliate_links" ON affiliate_links FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access newsletter_sponsorships" ON newsletter_sponsorships FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access revenue_entries" ON revenue_entries FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access advertiser_leads" ON advertiser_leads FOR ALL USING (auth.role() = 'authenticated');
