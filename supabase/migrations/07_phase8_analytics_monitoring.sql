-- ================================================================
-- PALGHAR KHABAR - PHASE 8 ANALYTICS & SYSTEM MONITORING MIGRATION
-- Migration: 07_phase8_analytics_monitoring.sql
-- ================================================================

-- 1. Analytics Settings Table (Singleton Pattern)
CREATE TABLE IF NOT EXISTS analytics_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000005'::uuid,
  ga_measurement_id TEXT NOT NULL DEFAULT '',
  analytics_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  consent_aware BOOLEAN NOT NULL DEFAULT TRUE,
  data_retention_days INT NOT NULL DEFAULT 90,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_analytics_settings CHECK (id = '00000000-0000-0000-0000-000000000005'::uuid)
);

INSERT INTO analytics_settings (id, ga_measurement_id, analytics_enabled)
VALUES ('00000000-0000-0000-0000-000000000005'::uuid, '', FALSE)
ON CONFLICT (id) DO NOTHING;

-- 2. Trending Settings Table (Singleton Pattern)
CREATE TABLE IF NOT EXISTS trending_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000006'::uuid,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  window_hours INT NOT NULL DEFAULT 48,
  recency_weight FLOAT NOT NULL DEFAULT 1.5,
  velocity_weight FLOAT NOT NULL DEFAULT 2.0,
  minimum_views INT NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_trending_settings CHECK (id = '00000000-0000-0000-0000-000000000006'::uuid)
);

INSERT INTO trending_settings (id, enabled, window_hours)
VALUES ('00000000-0000-0000-0000-000000000006'::uuid, TRUE, 48)
ON CONFLICT (id) DO NOTHING;

-- 3. First-Party Page View Logs
CREATE TABLE IF NOT EXISTS page_view_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  category_slug TEXT,
  session_hash TEXT,
  user_agent TEXT,
  referrer TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Search Events
CREATE TABLE IF NOT EXISTS search_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query TEXT NOT NULL,
  result_count INT NOT NULL DEFAULT 0,
  clicked_article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Share Events
CREATE TABLE IF NOT EXISTS share_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  platform VARCHAR(30) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Outbound Source Clicks
CREATE TABLE IF NOT EXISTS outbound_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. System Error Logs
CREATE TABLE IF NOT EXISTS system_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  severity VARCHAR(20) NOT NULL DEFAULT 'ERROR',
  module TEXT NOT NULL,
  message TEXT NOT NULL,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. System Alerts
CREATE TABLE IF NOT EXISTS system_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  severity VARCHAR(20) NOT NULL DEFAULT 'WARNING',
  module TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Admin Notifications
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'SYSTEM',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  link_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing for high-performance analytics queries
CREATE INDEX IF NOT EXISTS idx_page_view_logs_art ON page_view_logs(article_id, viewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_events_query ON search_events(query);
CREATE INDEX IF NOT EXISTS idx_system_alerts_unresolved ON system_alerts(is_resolved, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread ON admin_notifications(is_read, created_at DESC);

-- Row Level Security (RLS)
ALTER TABLE analytics_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE trending_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_view_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public analytics_settings read" ON analytics_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access analytics_settings" ON analytics_settings FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public trending_settings read" ON trending_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin full access trending_settings" ON trending_settings FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public page_view_logs insert" ON page_view_logs FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin full access page_view_logs" ON page_view_logs FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public search_events insert" ON search_events FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin full access search_events" ON search_events FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public share_events insert" ON share_events FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin full access share_events" ON share_events FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public outbound_clicks insert" ON outbound_clicks FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin full access outbound_clicks" ON outbound_clicks FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access system_errors" ON system_errors FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access system_alerts" ON system_alerts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access admin_notifications" ON admin_notifications FOR ALL USING (auth.role() = 'authenticated');
