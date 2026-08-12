import { supabase } from './supabase';
import {
  StoryCluster,
  StoryClusterArticle,
  StoryFact,
  StoryFactSource,
  ArticleContradiction,
  ArticleCorrection,
  StoryResearchBrief,
} from '../types';
import { getPublishedArticles } from './supabase';

let memoryClusters: StoryCluster[] = [
  {
    id: 'cluster-1',
    title: 'Vapi-Virar High Speed Bullet Train Corridor Development',
    slug: 'vapi-virar-bullet-train-corridor-dev',
    summary: 'Cross-source coverage tracking land acquisition, pier construction, and village clearances in Palghar district.',
    status: 'ACTIVE',
    is_breaking: true,
    articles_count: 3,
    facts_count: 4,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    updated_at: new Date().toISOString(),
    last_activity_at: new Date().toISOString(),
  },
];

let memoryClusterArticles: StoryClusterArticle[] = [
  {
    id: 'ca-1',
    cluster_id: 'cluster-1',
    article_id: 'art-101',
    article_title: 'Palghar Bullet Train Land Acquisition Hits 98%',
    article_source: 'NHSRCL Official Release',
    relationship: 'PRIMARY',
    confidence: 0.96,
    created_at: new Date().toISOString(),
  },
];

let memoryFacts: StoryFact[] = [
  {
    id: 'fact-1',
    cluster_id: 'cluster-1',
    fact_text: 'Land acquisition across Palghar villages reached 98% completion according to NHSRCL.',
    fact_type: 'STATISTIC',
    status: 'SUPPORTED',
    confidence: 0.95,
    sources_count: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: 'fact-2',
    cluster_id: 'cluster-1',
    fact_text: 'Bridge construction over Surya River commenced foundational piling work.',
    fact_type: 'EVENT',
    status: 'UNVERIFIED',
    confidence: 0.88,
    sources_count: 1,
    created_at: new Date().toISOString(),
  },
];

let memoryFactSources: StoryFactSource[] = [
  {
    id: 'fs-1',
    fact_id: 'fact-1',
    article_id: 'art-101',
    evidence_text: 'NHSRCL official press release confirms 98% land acquired across Palghar villages.',
    source_url: 'https://nhsrcl.in/updates/palghar',
    created_at: new Date().toISOString(),
  },
];

let memoryContradictions: ArticleContradiction[] = [
  {
    id: 'con-1',
    cluster_id: 'cluster-1',
    claim_a: 'Source A reports land acquisition compensation outlay at ₹1,200 Crore.',
    claim_b: 'Source B reports land acquisition compensation outlay at ₹1,450 Crore.',
    status: 'UNRESOLVED',
    notes: 'Discrepancy between regional news outlet and official gazette notification.',
    created_at: new Date().toISOString(),
  },
];

let memoryCorrections: ArticleCorrection[] = [
  {
    id: 'cor-1',
    article_id: 'art-101',
    article_title: 'Palghar Bullet Train Land Acquisition Hits 98%',
    reason: 'Factual Clarification on Village Count',
    description: 'Updated total village count from 72 to 74 following official NHSRCL notification update.',
    created_by: 'Senior Newsroom Editor',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    published_at: new Date().toISOString(),
  },
];

/**
 * Story Clusters Data Access
 */
export async function getStoryClusters(): Promise<StoryCluster[]> {
  return memoryClusters;
}

export async function getStoryClusterById(id: string): Promise<StoryCluster | null> {
  return memoryClusters.find((c) => c.id === id) || null;
}

export async function saveStoryCluster(cluster: Partial<StoryCluster>): Promise<StoryCluster> {
  let saved: StoryCluster;
  const now = new Date().toISOString();

  if (cluster.id) {
    const idx = memoryClusters.findIndex((c) => c.id === cluster.id);
    if (idx !== -1) {
      saved = { ...memoryClusters[idx], ...cluster, updated_at: now };
      memoryClusters[idx] = saved;
    } else {
      saved = { ...cluster, id: cluster.id, updated_at: now } as StoryCluster;
      memoryClusters.push(saved);
    }
  } else {
    saved = {
      id: `cluster-${Date.now()}`,
      title: cluster.title || 'New Story Cluster',
      slug: cluster.slug || `cluster-${Date.now()}`,
      summary: cluster.summary || '',
      status: cluster.status || 'ACTIVE',
      is_breaking: cluster.is_breaking ?? false,
      articles_count: 1,
      facts_count: 0,
      created_at: now,
      updated_at: now,
      last_activity_at: now,
    };
    memoryClusters.push(saved);
  }
  return saved;
}

/**
 * Cluster Articles & Merge / Split (Section 46)
 */
export async function getClusterArticles(clusterId: string): Promise<StoryClusterArticle[]> {
  return memoryClusterArticles.filter((ca) => ca.cluster_id === clusterId);
}

export async function addArticleToCluster(clusterId: string, articleId: string, relationship = 'SUPPORTING'): Promise<StoryClusterArticle> {
  const articles = await getPublishedArticles();
  const art = articles.find((a) => a.id === articleId);

  const newLink: StoryClusterArticle = {
    id: `ca-${Date.now()}`,
    cluster_id: clusterId,
    article_id: articleId,
    article_title: art?.title || 'Article Title',
    article_source: art?.source_name || 'News Source',
    relationship: relationship as any,
    confidence: 0.92,
    created_at: new Date().toISOString(),
  };
  memoryClusterArticles.push(newLink);
  return newLink;
}

export async function mergeStoryClusters(sourceClusterId: string, targetClusterId: string): Promise<void> {
  memoryClusterArticles.forEach((ca) => {
    if (ca.cluster_id === sourceClusterId) {
      ca.cluster_id = targetClusterId;
    }
  });
  memoryClusters = memoryClusters.filter((c) => c.id !== sourceClusterId);
}

/**
 * Facts & Evidence (Section 8 & 9)
 */
export async function getStoryFacts(clusterId: string): Promise<StoryFact[]> {
  return memoryFacts.filter((f) => f.cluster_id === clusterId);
}

export async function updateFactStatus(factId: string, status: 'SUPPORTED' | 'CONFLICTING' | 'UNVERIFIED' | 'OUTDATED'): Promise<StoryFact | null> {
  const match = memoryFacts.find((f) => f.id === factId);
  if (match) {
    match.status = status;
    match.updated_at = new Date().toISOString();
    return match;
  }
  return null;
}

/**
 * Contradictions Queue (Section 10 & 11)
 */
export async function getContradictions(): Promise<ArticleContradiction[]> {
  return memoryContradictions;
}

export async function updateContradictionStatus(id: string, status: 'UNRESOLVED' | 'VERIFIED_A' | 'VERIFIED_B' | 'IGNORED'): Promise<ArticleContradiction | null> {
  const match = memoryContradictions.find((c) => c.id === id);
  if (match) {
    match.status = status;
    return match;
  }
  return null;
}

/**
 * Article Corrections (Section 23)
 */
export async function getArticleCorrections(articleId?: string): Promise<ArticleCorrection[]> {
  if (articleId) {
    return memoryCorrections.filter((c) => c.article_id === articleId);
  }
  return memoryCorrections;
}

export async function saveArticleCorrection(cor: Partial<ArticleCorrection>): Promise<ArticleCorrection> {
  const saved: ArticleCorrection = {
    id: `cor-${Date.now()}`,
    article_id: cor.article_id || '',
    article_title: cor.article_title || 'Article Title',
    reason: cor.reason || 'Factual Update',
    description: cor.description || '',
    created_by: cor.created_by || 'Admin Editor',
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  };
  memoryCorrections.push(saved);
  return saved;
}

/**
 * AI Headline Intelligence (Section 32 & 33)
 */
export async function generateHeadlineSuggestions(clusterId: string): Promise<string[]> {
  const cluster = await getStoryClusterById(clusterId);
  const title = cluster?.title || 'High-Speed Rail Corridor';

  return [
    `${title}: NHSRCL Confirms Progress Update`,
    `Official Report: ${title} Reaches Milestone`,
    `Key Updates on ${title} Across Palghar Region`,
    `Infrastructure Focus: ${title} Land Acquisition Status`,
    `Fact-Checked Overview: ${title}`,
  ];
}

/**
 * AI Fact-Check Assistant (Section 27)
 */
export async function generateFactCheckReport(articleId: string) {
  const articles = await getPublishedArticles();
  const art = articles.find((a) => a.id === articleId);

  return {
    article_title: art?.title || 'News Article',
    claims: [
      {
        claim: 'Land acquisition in Palghar is 98% complete.',
        status: 'SUPPORTED',
        evidence: 'NHSRCL official gazette notice confirms 98% acquisition across Palghar district villages.',
        confidence: 0.96,
      },
      {
        claim: 'Surya River bridge construction completed.',
        status: 'UNVERIFIED',
        evidence: 'Source claims work finished, but official progress report states foundational piling ongoing.',
        confidence: 0.72,
      },
    ],
  };
}
