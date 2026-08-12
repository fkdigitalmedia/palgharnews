-- ================================================================
-- PALGHAR KHABAR - PHASE 14 HIGH-SCALE ARCHITECTURE & PERFORMANCE
-- Migration: 12_phase14_scaling_performance.sql
-- ================================================================

-- 1. Queue Jobs Engine (Section 3, 4, 5, 6, 7)
CREATE TABLE IF NOT EXISTS system_queue_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'QUEUED',
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3,
  locked_at TIMESTAMPTZ,
  locked_by VARCHAR(100),
  lease_expires_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  error_message TEXT,
  content_hash VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AI Result Cache (Section 16 & 17)
CREATE TABLE IF NOT EXISTS ai_cache_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_hash VARCHAR(64) NOT NULL,
  job_type VARCHAR(50) NOT NULL,
  result_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_hash_job UNIQUE (content_hash, job_type)
);

-- 3. Feature Flags System (Section 54)
CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO feature_flags (flag_key, name, is_enabled, description) VALUES
  ('advanced_ai', 'Advanced AI Engine', TRUE, 'Enable LLM article drafting, summarization, and tag extraction.'),
  ('story_intelligence', 'Story Intelligence & Fact Checking', TRUE, 'Enable multi-source story clustering and evidence verification.'),
  ('multilingual_translations', 'Multilingual Content Engine', TRUE, 'Enable translation matrix for Hindi, Marathi, and RTL Urdu.'),
  ('social_distribution', 'Social Media Distribution Hub', TRUE, 'Enable social post generation for Telegram and X.'),
  ('direct_advertising', 'Direct Advertising Network', TRUE, 'Enable direct sponsor campaigns and fallback cascade.')
ON CONFLICT (flag_key) DO NOTHING;

-- 4. Maintenance Settings Table (Section 55)
CREATE TABLE IF NOT EXISTS maintenance_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000008'::uuid,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  message TEXT DEFAULT 'Palghar Khabar is currently undergoing scheduled maintenance. Please check back shortly.',
  allow_admin_access BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO maintenance_settings (id, is_enabled, message, allow_admin_access) VALUES
  ('00000000-0000-0000-0000-000000000008'::uuid, FALSE, 'Palghar Khabar is currently undergoing scheduled maintenance. Please check back shortly.', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 5. Circuit Breakers (Section 57)
CREATE TABLE IF NOT EXISTS circuit_breakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name VARCHAR(50) UNIQUE NOT NULL,
  failure_count INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'CLOSED',
  last_failure_at TIMESTAMPTZ,
  cooldown_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO circuit_breakers (service_name, failure_count, status) VALUES
  ('OPENAI', 0, 'CLOSED'),
  ('GEMINI', 0, 'CLOSED'),
  ('RSS_INGESTION', 0, 'CLOSED'),
  ('TELEGRAM', 0, 'CLOSED')
ON CONFLICT (service_name) DO NOTHING;

-- Indexing
CREATE INDEX IF NOT EXISTS idx_system_queue_status_prio ON system_queue_jobs(status, priority, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_cache_hash ON ai_cache_entries(content_hash);
CREATE INDEX IF NOT EXISTS idx_circuit_breakers_status ON circuit_breakers(status);

-- RLS Policies
ALTER TABLE system_queue_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_cache_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE circuit_breakers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read feature_flags" ON feature_flags FOR SELECT USING (TRUE);
CREATE POLICY "Public read maintenance_settings" ON maintenance_settings FOR SELECT USING (TRUE);

CREATE POLICY "Admin full access system_queue_jobs" ON system_queue_jobs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ai_cache_entries" ON ai_cache_entries FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access feature_flags" ON feature_flags FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access maintenance_settings" ON maintenance_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access circuit_breakers" ON circuit_breakers FOR ALL USING (auth.role() = 'authenticated');
