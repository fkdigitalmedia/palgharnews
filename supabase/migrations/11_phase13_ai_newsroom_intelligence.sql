-- ================================================================
-- PALGHAR KHABAR - PHASE 13 ADVANCED AI NEWSROOM & STORY INTELLIGENCE
-- Migration: 11_phase13_ai_newsroom_intelligence.sql
-- ================================================================

-- 1. Story Clusters Table (Section 3)
CREATE TABLE IF NOT EXISTS story_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  is_breaking BOOLEAN NOT NULL DEFAULT FALSE,
  primary_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Initial Story Cluster
INSERT INTO story_clusters (id, title, slug, summary, status, is_breaking) VALUES
  ('00000000-0000-0000-0000-000000000401', 'Vapi-Virar High Speed Bullet Train Corridor Development', 'vapi-virar-bullet-train-corridor-dev', 'Cross-source coverage tracking land acquisition, pier construction, and village clearances in Palghar district.', 'ACTIVE', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 2. Story Cluster Articles Junction (Section 4 & 5)
CREATE TABLE IF NOT EXISTS story_cluster_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID NOT NULL REFERENCES story_clusters(id) ON DELETE CASCADE,
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  relationship VARCHAR(20) DEFAULT 'SUPPORTING',
  confidence NUMERIC(4,2) DEFAULT 0.92,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_cluster_article UNIQUE (cluster_id, article_id)
);

-- 3. Extracted Facts Table (Section 8 & 9)
CREATE TABLE IF NOT EXISTS story_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID NOT NULL REFERENCES story_clusters(id) ON DELETE CASCADE,
  fact_text TEXT NOT NULL,
  fact_type VARCHAR(30) DEFAULT 'EVENT',
  status VARCHAR(20) DEFAULT 'UNVERIFIED',
  confidence NUMERIC(4,2) DEFAULT 0.90,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO story_facts (id, cluster_id, fact_text, fact_type, status, confidence) VALUES
  ('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000401', 'Land acquisition across Palghar villages reached 98% completion according to NHSRCL.', 'STATISTIC', 'SUPPORTED', 0.95),
  ('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000401', 'Bridge over Surya river commenced foundational piling.', 'EVENT', 'UNVERIFIED', 0.88)
ON CONFLICT (id) DO NOTHING;

-- 4. Fact Evidence Mapping (Section 8)
CREATE TABLE IF NOT EXISTS story_fact_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fact_id UUID NOT NULL REFERENCES story_facts(id) ON DELETE CASCADE,
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  evidence_text TEXT NOT NULL,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Contradiction Detection Queue (Section 10 & 11)
CREATE TABLE IF NOT EXISTS article_contradictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID REFERENCES story_clusters(id) ON DELETE CASCADE,
  claim_a TEXT NOT NULL,
  source_a_article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  claim_b TEXT NOT NULL,
  source_b_article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'UNRESOLVED',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO article_contradictions (id, cluster_id, claim_a, claim_b, status, notes) VALUES
  ('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000401', 'Source A reports land acquisition cost at ₹1,200 Crore.', 'Source B reports land acquisition cost at ₹1,450 Crore.', 'UNRESOLVED', 'Discrepancy in compensation budget estimate.')
ON CONFLICT (id) DO NOTHING;

-- 6. Article Corrections Table (Section 23)
CREATE TABLE IF NOT EXISTS article_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  reason VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  created_by TEXT DEFAULT 'Admin Editor',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Story Research Briefs Table (Section 31)
CREATE TABLE IF NOT EXISTS story_research_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID NOT NULL REFERENCES story_clusters(id) ON DELETE CASCADE,
  what_happened TEXT NOT NULL,
  known_facts TEXT[] DEFAULT '{}',
  unverified_claims TEXT[] DEFAULT '{}',
  key_people TEXT[] DEFAULT '{}',
  key_dates TEXT[] DEFAULT '{}',
  questions_remaining TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing
CREATE INDEX IF NOT EXISTS idx_story_clusters_status ON story_clusters(status);
CREATE INDEX IF NOT EXISTS idx_story_clusters_slug ON story_clusters(slug);
CREATE INDEX IF NOT EXISTS idx_story_facts_cluster ON story_facts(cluster_id);
CREATE INDEX IF NOT EXISTS idx_contradictions_status ON article_contradictions(status);
CREATE INDEX IF NOT EXISTS idx_article_corrections_art ON article_corrections(article_id);

-- RLS Policies
ALTER TABLE story_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_cluster_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_fact_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_contradictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_research_briefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active story_clusters" ON story_clusters FOR SELECT USING (status != 'ARCHIVED');
CREATE POLICY "Public read story_cluster_articles" ON story_cluster_articles FOR SELECT USING (TRUE);
CREATE POLICY "Public read article_corrections" ON article_corrections FOR SELECT USING (TRUE);

CREATE POLICY "Admin full access story_clusters" ON story_clusters FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access story_cluster_articles" ON story_cluster_articles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access story_facts" ON story_facts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access story_fact_sources" ON story_fact_sources FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access article_contradictions" ON article_contradictions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access article_corrections" ON article_corrections FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access story_research_briefs" ON story_research_briefs FOR ALL USING (auth.role() = 'authenticated');
