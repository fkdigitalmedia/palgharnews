-- ================================================================
-- PALGHAR KHABAR - PHASE 1 FOUNDATION SCHEMA & RLS MIGRATION
-- ================================================================

-- Create User Roles Enum
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'editor', 'author');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'author',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Site Settings Table (Singleton Constraint: Only 1 global row allowed)
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  site_name TEXT NOT NULL DEFAULT 'Palghar Khabar',
  site_description TEXT NOT NULL DEFAULT 'Independent Digital News & AI Publishing Platform',
  logo_url TEXT,
  favicon_url TEXT,
  default_language VARCHAR(10) NOT NULL DEFAULT 'en',
  default_timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  maintenance_message TEXT DEFAULT 'System undergoing scheduled maintenance. Please check back shortly.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT singleton_settings_row CHECK (id = '00000000-0000-0000-0000-000000000001'::uuid)
);

-- Seed Singleton Site Settings Row if absent
INSERT INTO site_settings (id, site_name, site_description)
VALUES ('00000000-0000-0000-0000-000000000001'::uuid, 'Palghar Khabar', 'Independent Digital News & AI Publishing Platform')
ON CONFLICT (id) DO NOTHING;

-- 3. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles: Users can read all profiles, update their own display_name
CREATE POLICY "Public profiles read" ON profiles FOR SELECT USING (TRUE);
CREATE POLICY "Users update self profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Site Settings: Public READ, Admin ONLY WRITE
CREATE POLICY "Public site_settings read" ON site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin site_settings update" ON site_settings FOR ALL USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Audit Logs: Admin READ & System INSERT
CREATE POLICY "Admin audit_logs read" ON audit_logs FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);
CREATE POLICY "Authenticated audit_logs insert" ON audit_logs FOR INSERT WITH CHECK (
  auth.role() = 'authenticated'
);
