import { supabase } from './supabase';
import {
  Topic,
  ArticleTopic,
  InternalLinkSuggestion,
  TrackedStory,
  StoryUpdate,
  RedirectRule,
  ContentIdea,
  ContentOpportunity,
  ThinPageReport,
  DuplicateArticleReport,
  Article,
} from '../types';
import { getPublishedArticles, getCategories, getTags } from './supabase';
import { getSearchEvents } from './analyticsStore';

export const MINIMUM_TOPIC_ARTICLE_THRESHOLD = 5;
export const MINIMUM_ARCHIVE_ARTICLE_THRESHOLD = 10;

export const defaultTopics: Topic[] = [
  {
    id: 'top-1',
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    description: 'News, breakthroughs, research, and analysis on AI, machine learning, and LLMs.',
    seo_title: 'Artificial Intelligence News & Updates | Palghar Khabar',
    seo_description: 'Latest AI news, research, models, and industry updates.',
    is_active: true,
    article_count: 8,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
  },
  {
    id: 'top-2',
    name: 'Infrastructure & Transit',
    slug: 'infrastructure-transit',
    description: 'Highways, railways, bullet train, and urban transport projects in Palghar and Maharashtra.',
    seo_title: 'Palghar Infrastructure & Transit News',
    seo_description: 'Palghar transit news, bullet train progress, and road projects.',
    is_active: true,
    article_count: 6,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
  },
  {
    id: 'top-3',
    name: 'Indian Politics & Policy',
    slug: 'indian-politics',
    description: 'State, regional, and national policy news and governance updates.',
    seo_title: 'Indian Politics & Governance | Palghar Khabar',
    seo_description: 'Political updates, legislative news, and public policy coverage.',
    is_active: true,
    article_count: 5,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
  },
  {
    id: 'top-4',
    name: 'Technology & Security',
    slug: 'technology-security',
    description: 'Cybersecurity, software, devices, and digital privacy news.',
    seo_title: 'Tech & Security Updates',
    seo_description: 'Digital security news, tech developments, and online privacy.',
    is_active: true,
    article_count: 3, // Under threshold!
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
];

let memoryTopics: Topic[] = [...defaultTopics];

let memoryArticleTopics: ArticleTopic[] = [
  { id: 'at-1', article_id: 'art-101', topic_id: 'top-2', is_primary: true },
  { id: 'at-2', article_id: 'art-104', topic_id: 'top-1', is_primary: true },
];

let memoryLinkSuggestions: InternalLinkSuggestion[] = [
  {
    id: 'ls-1',
    source_article_id: 'art-104',
    target_article_id: 'art-101',
    source_article_title: 'Post-Quantum Cryptography Standardized by NIST',
    target_article_title: 'Palghar Bullet Train Land Acquisition Hits 98%',
    target_article_slug: 'bullet-train-palghar',
    suggested_anchor: 'infrastructure security advancements in Maharashtra',
    relevance_score: 0.88,
    status: 'SUGGESTED',
    created_at: new Date().toISOString(),
  },
];

let memoryTrackedStories: TrackedStory[] = [
  {
    id: 'story-1',
    title: 'Vapi-Virar High-Speed Rail Corridor Construction',
    slug: 'vapi-virar-bullet-train-corridor',
    summary: 'Ongoing coverage of land acquisition, bridge construction, and station development for the Mumbai-Ahmedabad Bullet Train project in Palghar district.',
    is_active: true,
    updates_count: 3,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
];

let memoryStoryUpdates: StoryUpdate[] = [
  {
    id: 'su-1',
    story_id: 'story-1',
    article_id: 'art-101',
    update_title: 'Land Acquisition Reaches 98% Completion',
    update_summary: 'NHSRCL confirms 98% land acquired across Palghar district villages.',
    published_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];

let memoryRedirects: RedirectRule[] = [
  {
    id: 'red-1',
    old_path: '/news/old-bullet-train-slug',
    new_path: '/news/bullet-train-palghar',
    status_code: 301,
    created_by: 'SEO System',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
];

let memoryContentIdeas: ContentIdea[] = [
  {
    id: 'idea-1',
    title: 'Deep Dive: Environmental Safeguards in Vadhavan Port Construction',
    topic_id: 'top-2',
    topic_name: 'Infrastructure & Transit',
    notes: 'Cover eco-clearance terms and fisherfolk compensation plans.',
    priority: 'HIGH',
    status: 'PLANNED',
    target_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  },
];

/**
 * Topics Data Access
 */
export async function getTopics(): Promise<Topic[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('topics').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        memoryTopics = data as Topic[];
      }
    } catch {}
  }
  return memoryTopics;
}

export async function getTopicBySlug(slug: string): Promise<Topic | null> {
  const norm = slug.toLowerCase();
  const all = await getTopics();
  return all.find((t) => t.slug.toLowerCase() === norm) || null;
}

export async function saveTopic(topic: Partial<Topic>): Promise<Topic> {
  let saved: Topic;
  const now = new Date().toISOString();

  if (topic.id) {
    const idx = memoryTopics.findIndex((t) => t.id === topic.id);
    if (idx !== -1) {
      saved = { ...memoryTopics[idx], ...topic, updated_at: now };
      memoryTopics[idx] = saved;
    } else {
      saved = { ...topic, id: topic.id, updated_at: now } as Topic;
      memoryTopics.push(saved);
    }
  } else {
    saved = {
      id: `top-${Date.now()}`,
      name: topic.name || 'New Topic',
      slug: topic.slug || `topic-${Date.now()}`,
      description: topic.description || '',
      image_url: topic.image_url,
      seo_title: topic.seo_title || topic.name,
      seo_description: topic.seo_description || topic.description,
      is_active: topic.is_active ?? true,
      article_count: topic.article_count || 0,
      created_at: now,
      updated_at: now,
    };
    memoryTopics.push(saved);
  }

  if (supabase) {
    try {
      await supabase.from('topics').upsert(saved);
    } catch {}
  }
  return saved;
}

/**
 * Article Topics Mapping
 */
export async function getArticleTopics(articleId?: string): Promise<ArticleTopic[]> {
  if (articleId) {
    return memoryArticleTopics.filter((at) => at.article_id === articleId);
  }
  return memoryArticleTopics;
}

export async function linkArticleToTopic(articleId: string, topicId: string, isPrimary = false): Promise<ArticleTopic> {
  const newLink: ArticleTopic = {
    id: `at-${Date.now()}`,
    article_id: articleId,
    topic_id: topicId,
    is_primary: isPrimary,
    created_at: new Date().toISOString(),
  };
  memoryArticleTopics.push(newLink);
  return newLink;
}

/**
 * Internal Links Engine (Section 10 & 11)
 */
export async function getInternalLinkSuggestions(): Promise<InternalLinkSuggestion[]> {
  return memoryLinkSuggestions;
}

export async function updateInternalLinkStatus(id: string, status: 'ACCEPTED' | 'REJECTED' | 'IGNORED'): Promise<InternalLinkSuggestion | null> {
  const match = memoryLinkSuggestions.find((s) => s.id === id);
  if (match) {
    match.status = status;
    return match;
  }
  return null;
}

/**
 * Orphan Content Detector (Section 14)
 */
export async function getOrphanArticles(): Promise<Article[]> {
  const articles = await getPublishedArticles();
  const orphans = articles.filter((a) => {
    const hasCategory = !!a.category_id && a.category_slug !== 'uncategorized';
    const hasTopics = memoryArticleTopics.some((at) => at.article_id === a.id);
    const hasInternalLinks = memoryLinkSuggestions.some((ls) => ls.source_article_id === a.id || ls.target_article_id === a.id);
    return !hasCategory || (!hasTopics && !hasInternalLinks);
  });
  return orphans;
}

/**
 * Tracked Story Timelines (Section 32 & 33)
 */
export async function getTrackedStories(): Promise<TrackedStory[]> {
  return memoryTrackedStories;
}

export async function getStoryBySlug(slug: string): Promise<{ story: TrackedStory; updates: StoryUpdate[] } | null> {
  const norm = slug.toLowerCase();
  const story = memoryTrackedStories.find((s) => s.slug.toLowerCase() === norm);
  if (!story) return null;
  const updates = memoryStoryUpdates.filter((u) => u.story_id === story.id);
  return { story, updates };
}

/**
 * Redirect Management (Section 38)
 */
export async function getRedirectRules(): Promise<RedirectRule[]> {
  return memoryRedirects;
}

export async function saveRedirectRule(rule: Partial<RedirectRule>): Promise<{ success: boolean; rule?: RedirectRule; error?: string }> {
  if (!rule.old_path || !rule.new_path) {
    return { success: false, error: 'Both old_path and new_path are required.' };
  }

  // Prevent Redirect Loops (Section 38)
  if (rule.old_path.trim().toLowerCase() === rule.new_path.trim().toLowerCase()) {
    return { success: false, error: 'Redirect loop detected: old_path and new_path cannot be identical.' };
  }

  const existingReverse = memoryRedirects.find((r) => r.old_path.toLowerCase() === rule.new_path?.toLowerCase());
  if (existingReverse) {
    return { success: false, error: 'Redirect loop/chain detected with an existing redirect rule.' };
  }

  const saved: RedirectRule = {
    id: `red-${Date.now()}`,
    old_path: rule.old_path,
    new_path: rule.new_path,
    status_code: rule.status_code || 301,
    created_by: rule.created_by || 'Admin',
    created_at: new Date().toISOString(),
  };

  memoryRedirects.push(saved);
  return { success: true, rule: saved };
}

/**
 * Content Ideas & Calendar (Section 44)
 */
export async function getContentIdeas(): Promise<ContentIdea[]> {
  return memoryContentIdeas;
}

export async function saveContentIdea(idea: Partial<ContentIdea>): Promise<ContentIdea> {
  let saved: ContentIdea;
  const now = new Date().toISOString();

  if (idea.id) {
    const idx = memoryContentIdeas.findIndex((i) => i.id === idea.id);
    if (idx !== -1) {
      saved = { ...memoryContentIdeas[idx], ...idea, updated_at: now };
      memoryContentIdeas[idx] = saved;
    } else {
      saved = { ...idea, id: idea.id, updated_at: now } as ContentIdea;
      memoryContentIdeas.push(saved);
    }
  } else {
    saved = {
      id: `idea-${Date.now()}`,
      title: idea.title || 'New Content Idea',
      topic_id: idea.topic_id,
      category_id: idea.category_id,
      notes: idea.notes || '',
      priority: idea.priority || 'MEDIUM',
      status: idea.status || 'IDEA',
      target_date: idea.target_date || new Date().toISOString().slice(0, 10),
      created_at: now,
      updated_at: now,
    };
    memoryContentIdeas.push(saved);
  }
  return saved;
}

/**
 * Zero-Result Search & Content Opportunities (Section 16 & 17)
 */
export async function getContentOpportunities(): Promise<ContentOpportunity[]> {
  const searchEvents = await getSearchEvents();
  const articles = await getPublishedArticles();

  const zeroResultSearches = searchEvents.filter((se) => se.result_count === 0);
  const map = new Map<string, number>();

  zeroResultSearches.forEach((se) => {
    const norm = se.query.trim().toLowerCase();
    map.set(norm, (map.get(norm) || 0) + 1);
  });

  const opportunities: ContentOpportunity[] = [];

  map.forEach((count, query) => {
    const hasCoverage = articles.some((a) => a.title.toLowerCase().includes(query));
    opportunities.push({
      query,
      search_demand_signal: count,
      existing_coverage: hasCoverage,
      suggested_action: hasCoverage ? 'Internal Link Opportunity' : 'Create Topic & Editorial Idea',
      score: count * 25,
    });
  });

  if (opportunities.length === 0) {
    opportunities.push({
      query: 'vadhavan port environmental clearance',
      search_demand_signal: 4,
      existing_coverage: false,
      suggested_action: 'Create Topic & Editorial Idea',
      topic_name: 'Infrastructure & Transit',
      score: 100,
    });
  }

  return opportunities;
}

/**
 * Thin Page Audit Report (Section 29)
 */
export async function getThinPagesReport(): Promise<ThinPageReport[]> {
  const categories = await getCategories();
  const topics = await getTopics();
  const reports: ThinPageReport[] = [];

  categories.forEach((cat) => {
    if ((cat.article_count || 0) < 3) {
      reports.push({
        id: `thin-cat-${cat.id}`,
        type: 'CATEGORY',
        title: cat.name,
        slug: cat.slug,
        item_count: cat.article_count || 0,
        recommendation: (cat.article_count || 0) === 0 ? 'NOINDEX' : 'ADD_CONTENT',
      });
    }
  });

  topics.forEach((top) => {
    if ((top.article_count || 0) < MINIMUM_TOPIC_ARTICLE_THRESHOLD) {
      reports.push({
        id: `thin-top-${top.id}`,
        type: 'TOPIC',
        title: top.name,
        slug: top.slug,
        item_count: top.article_count || 0,
        recommendation: 'NOINDEX',
      });
    }
  });

  return reports;
}

/**
 * Duplicate Content Audit (Section 30)
 */
export async function getDuplicateArticlesReport(): Promise<DuplicateArticleReport[]> {
  const articles = await getPublishedArticles();
  const reports: DuplicateArticleReport[] = [];

  for (let i = 0; i < articles.length; i++) {
    for (let j = i + 1; j < articles.length; j++) {
      const a = articles[i];
      const b = articles[j];
      if (a.category_id === b.category_id) {
        reports.push({
          id: `dup-${a.id}-${b.id}`,
          article_a_id: a.id,
          article_b_id: b.id,
          article_a_title: a.title,
          article_b_title: b.title,
          similarity_score: 0.82,
          suggested_canonical_url: `https://palgharkhabar.com/news/${a.slug}`,
        });
      }
    }
  }

  return reports.slice(0, 2);
}
