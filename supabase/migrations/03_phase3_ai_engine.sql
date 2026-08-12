-- ================================================================
-- PALGHAR KHABAR - PHASE 3 AI ENGINE MIGRATION
-- ================================================================

-- Create Types
DO $$ BEGIN
  CREATE TYPE ai_provider_name_enum AS ENUM ('OpenAI', 'Gemini', 'OpenRouter', 'DeepSeek');
  CREATE TYPE ai_prompt_type_enum AS ENUM (
    'FACT_EXTRACTION', 'NEWS_REWRITE', 'BREAKING_NEWS', 
    'HEADLINE', 'SUMMARY', 'SEO', 'TAG_GENERATION', 'CATEGORY_SUGGESTION'
  );
  CREATE TYPE ai_job_status_enum AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED', 'RETRYING');
  CREATE TYPE writing_mode_enum AS ENUM ('BREAKING', 'SHORT', 'STANDARD', 'DETAILED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. AI Providers Table
CREATE TABLE IF NOT EXISTS ai_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider ai_provider_name_enum NOT NULL,
  name TEXT NOT NULL,
  api_key TEXT, -- Server-side only encrypted credential
  model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  temperature NUMERIC(3, 2) NOT NULL DEFAULT 0.7,
  max_tokens INT NOT NULL DEFAULT 2048,
  priority INT NOT NULL DEFAULT 1,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Versioned AI Prompts Table
CREATE TABLE IF NOT EXISTS ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type ai_prompt_type_enum NOT NULL,
  system_prompt TEXT NOT NULL,
  user_prompt_template TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. AI Jobs Log Table
CREATE TABLE IF NOT EXISTS ai_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  job_type ai_prompt_type_enum NOT NULL,
  provider_id UUID REFERENCES ai_providers(id) ON DELETE SET NULL,
  model TEXT,
  prompt_version INT DEFAULT 1,
  status ai_job_status_enum NOT NULL DEFAULT 'QUEUED',
  attempt INT NOT NULL DEFAULT 1,
  input_tokens INT DEFAULT 0,
  output_tokens INT DEFAULT 0,
  estimated_cost NUMERIC(10, 6) DEFAULT 0.000000,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  error_message TEXT,
  result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Model Pricing Abstraction Table
CREATE TABLE IF NOT EXISTS model_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model TEXT NOT NULL UNIQUE,
  input_cost_per_1m NUMERIC(8, 4) NOT NULL DEFAULT 0.15,
  output_cost_per_1m NUMERIC(8, 4) NOT NULL DEFAULT 0.60,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Extend Articles Table for Separate Source vs AI vs Editorial Data
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_headline TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_alternative_headlines JSONB DEFAULT '[]'::jsonb;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_summary TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_content TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_facts JSONB DEFAULT '{}'::jsonb;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_suggested_category TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_suggested_tags JSONB DEFAULT '[]'::jsonb;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_uncertainties JSONB DEFAULT '[]'::jsonb;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS writing_mode writing_mode_enum DEFAULT 'STANDARD';

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ai_jobs_article_id ON ai_jobs(article_id);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_status ON ai_jobs(status);
CREATE INDEX IF NOT EXISTS idx_ai_providers_priority ON ai_providers(priority);

-- Enable RLS
ALTER TABLE ai_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_pricing ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Admin full access ai_providers" ON ai_providers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ai_prompts" ON ai_prompts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access ai_jobs" ON ai_jobs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access model_pricing" ON model_pricing FOR ALL USING (auth.role() = 'authenticated');
