import { createClient } from '@supabase/supabase-js';
import {
  initialArticles,
  initialCategories,
  initialSources,
  initialAIProviders,
  initialAIPrompts,
  initialAdSenseSettings,
  initialAuditLogs,
} from './mockStore';
import {
  Article,
  Category,
  Tag,
  Author,
  Source,
  SourceFeedItem,
  AIProviderConfig,
  AIPrompt,
  AdSenseSettings,
  AuditLog,
  ArticleStatus,
  ArticleVersion,
  ScheduledPost,
  PublishingLog,
  SlugRedirect,
  PublishingSettings,
  DuplicateStatus,
} from '../types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('mock.supabase.co') &&
  supabaseAnonKey.length > 20;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// In-Memory mutable fallback cache for local dev / demo
let articlesStore: Article[] = [...initialArticles];
let categoriesStore: Category[] = [...initialCategories];
let sourcesStore: Source[] = [...initialSources];
let aiProvidersStore: AIProviderConfig[] = [...initialAIProviders];
let adsenseStore: AdSenseSettings = { ...initialAdSenseSettings };
let auditLogsStore: AuditLog[] = [...initialAuditLogs];

// Phase 4 Stores
let tagsStore: Tag[] = [
  { id: 'tag-1', name: 'AI', slug: 'ai' },
  { id: 'tag-2', name: 'Software Engineering', slug: 'software-engineering' },
  { id: 'tag-3', name: 'Technology', slug: 'technology' },
  { id: 'tag-4', name: 'Future Tech', slug: 'future-tech' },
  { id: 'tag-5', name: 'Semiconductors', slug: 'semiconductors' },
  { id: 'tag-6', name: 'Business', slug: 'business' },
  { id: 'tag-7', name: 'India', slug: 'india' },
];

let authorsStore: Author[] = [
  {
    id: 'auth-1',
    name: 'Palghar News Desk',
    slug: 'palghar-news-desk',
    email: 'editor@palgharkhabar.com',
    role: 'admin',
    bio: 'Primary editorial desk for Palghar Khabar independent breaking news.',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    is_active: true,
  },
  {
    id: 'auth-2',
    name: 'Financial Bureau',
    slug: 'financial-bureau',
    email: 'finance@palgharkhabar.com',
    role: 'editor',
    bio: 'Specialized market analysis and macroeconomic reporting team.',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    is_active: true,
  },
];

let articleVersionsStore: ArticleVersion[] = [
  {
    id: 'ver-1',
    article_id: 'art-101',
    version_number: 1,
    title: 'Next-Generation AI Models Revolutionize Global Software Engineering Workflows',
    excerpt: 'Frontier AI models demonstrate unprecedented reasoning and automated coding capabilities.',
    content: '<p>Initial AI generated draft content.</p>',
    seo_title: 'Next-Gen AI Models Revolutionize Software Engineering',
    meta_description: 'Frontier AI models demonstrate automated coding capabilities.',
    created_by: 'AI Generator',
    source_type: 'AI',
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 'ver-2',
    article_id: 'art-101',
    version_number: 2,
    title: 'Next-Generation AI Models Revolutionize Global Software Engineering Workflows',
    excerpt: 'Frontier AI models demonstrate unprecedented reasoning and automated coding capabilities, transforming how developers design, test, and deploy production software.',
    content: '<p>Final edited newsroom content verified by editor.</p>',
    seo_title: 'Next-Gen AI Models Revolutionize Software Engineering | Palghar Khabar',
    meta_description: 'Frontier AI models demonstrate unprecedented reasoning and automated coding capabilities.',
    created_by: 'Palghar News Desk',
    source_type: 'EDITOR',
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
];

let scheduledPostsStore: ScheduledPost[] = [];
let publishingLogsStore: PublishingLog[] = [];
let slugRedirectsStore: SlugRedirect[] = [];
let publishingSettingsStore: PublishingSettings = {
  id: '00000000-0000-0000-0000-000000000002',
  require_approval: true,
  default_author_id: 'auth-1',
  default_category_id: 'cat-1',
  allow_scheduling: true,
  require_source_attribution: true,
  require_featured_image: false,
  require_seo_metadata: false,
  default_timezone: 'Asia/Kolkata',
};

// --- ARTICLES DATA ACCESS & FILTERS (PHASE 4 UPGRADE) ---

export async function getPublishedArticles(): Promise<Article[]> {
  const nowStr = new Date().toISOString();
  if (supabase) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .lte('published_at', nowStr)
      .order('published_at', { ascending: false });
    if (!error && data && data.length > 0) return data as Article[];
  }
  return articlesStore.filter(
    (a) => a.status === 'PUBLISHED' && !a.deleted_at && a.published_at && new Date(a.published_at).getTime() <= Date.now()
  );
}

export async function getSlugRedirect(oldSlug: string): Promise<SlugRedirect | null> {
  const found = slugRedirectsStore.find((r) => r.old_slug.toLowerCase() === oldSlug.toLowerCase());
  return found || null;
}

export async function getPublicArticleBySlug(slug: string): Promise<{ article: Article | null; redirectUrl?: string }> {
  const published = await getPublishedArticles();
  const directMatch = published.find((a) => a.slug.toLowerCase() === slug.toLowerCase());

  if (directMatch) {
    return { article: directMatch };
  }

  // Check 301 Slug Redirects
  const redirectRecord = await getSlugRedirect(slug);
  if (redirectRecord) {
    return { article: null, redirectUrl: `/news/${redirectRecord.new_slug}` };
  }

  return { article: null };
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const res = await getPublicArticleBySlug(slug);
  return res.article;
}

export async function getArticleById(id: string): Promise<Article | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .single();
    if (!error && data) return data as Article;
  }
  return articlesStore.find((a) => a.id === id) || null;
}

export async function getArticlesByCategory(categorySlug: string): Promise<Article[]> {
  const published = await getPublishedArticles();
  return published.filter(
    (a) => a.category_slug?.toLowerCase() === categorySlug.toLowerCase()
  );
}

export async function getArticlesByTag(tagSlug: string): Promise<Article[]> {
  const published = await getPublishedArticles();
  return published.filter((a) =>
    a.tags?.some((t) => t.toLowerCase().replace(/\s+/g, '-') === tagSlug.toLowerCase())
  );
}

export async function searchArticles(query: string): Promise<Article[]> {
  const published = await getPublishedArticles();
  if (!query) return published;
  const q = query.toLowerCase().trim();
  return published.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      a.tags?.some((t) => t.toLowerCase().includes(q))
  );
}

export interface PublicPaginatedResult {
  articles: Article[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getPublicArticlesByCategory(
  categorySlug: string,
  page = 1,
  pageSize = 12
): Promise<PublicPaginatedResult> {
  const published = await getPublishedArticles();
  const filtered = published.filter(
    (a) => a.category_slug?.toLowerCase() === categorySlug.toLowerCase()
  );

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return { articles: paginated, totalCount, page, pageSize, totalPages };
}

export async function getPublicArticlesByTag(
  tagSlug: string,
  page = 1,
  pageSize = 12
): Promise<PublicPaginatedResult> {
  const published = await getPublishedArticles();
  const normalizedTag = tagSlug.toLowerCase();
  const filtered = published.filter((a) =>
    a.tags?.some((t) => t.toLowerCase().replace(/\s+/g, '-') === normalizedTag)
  );

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return { articles: paginated, totalCount, page, pageSize, totalPages };
}

export async function getPublicArticlesByAuthor(
  authorSlug: string,
  page = 1,
  pageSize = 12
): Promise<PublicPaginatedResult> {
  const published = await getPublishedArticles();
  const author = authorsStore.find((a) => a.slug.toLowerCase() === authorSlug.toLowerCase() && a.is_active);

  if (!author) {
    return { articles: [], totalCount: 0, page: 1, pageSize, totalPages: 1 };
  }

  const filtered = published.filter(
    (a) => a.author_id === author.id || a.author_name?.toLowerCase() === author.name.toLowerCase()
  );

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return { articles: paginated, totalCount, page, pageSize, totalPages };
}

export async function getPublicLatestArticles(page = 1, pageSize = 12): Promise<PublicPaginatedResult> {
  const published = await getPublishedArticles();
  const sorted = [...published].sort(
    (a, b) => new Date(b.published_at || b.created_at).getTime() - new Date(a.published_at || a.created_at).getTime()
  );

  const totalCount = sorted.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  return { articles: paginated, totalCount, page, pageSize, totalPages };
}

export async function getPublicTrendingArticles(limit = 10): Promise<Article[]> {
  const published = await getPublishedArticles();
  return [...published]
    .sort((a, b) => {
      const scoreA = a.trending_score || (a.view_count || 0) + (a.is_trending ? 100 : 0);
      const scoreB = b.trending_score || (b.view_count || 0) + (b.is_trending ? 100 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export async function getPublicSearchResults(
  query: string,
  page = 1,
  pageSize = 12
): Promise<PublicPaginatedResult> {
  const results = await searchArticles(query);
  const totalCount = results.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const paginated = results.slice((page - 1) * pageSize, page * pageSize);

  return { articles: paginated, totalCount, page, pageSize, totalPages };
}

export async function getPublicAuthorBySlug(authorSlug: string): Promise<Author | null> {
  const author = authorsStore.find((a) => a.slug.toLowerCase() === authorSlug.toLowerCase() && a.is_active);
  return author || null;
}

export async function getPublicTagBySlug(tagSlug: string): Promise<Tag | null> {
  const normalized = tagSlug.toLowerCase();
  const tag = tagsStore.find((t) => t.slug.toLowerCase() === normalized || t.name.toLowerCase().replace(/\s+/g, '-') === normalized);
  return tag || null;
}

export interface AdminArticleQueryParams {
  search?: string;
  status?: string;
  source_id?: string;
  category_id?: string;
  author_id?: string;
  duplicate_status?: string;
  ai_status?: string; // 'HAS_AI' | 'NO_AI'
  date_from?: string;
  date_to?: string;
  sort_by?: 'newest' | 'oldest' | 'recently_updated' | 'recently_imported' | 'scheduled' | 'most_viewed';
  page?: number;
  page_size?: number;
}

export interface AdminArticlePaginatedResult {
  articles: Article[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getPaginatedArticlesAdmin(
  params: AdminArticleQueryParams = {}
): Promise<AdminArticlePaginatedResult> {
  const {
    search = '',
    status = 'ALL',
    source_id = 'ALL',
    category_id = 'ALL',
    author_id = 'ALL',
    duplicate_status = 'ALL',
    ai_status = 'ALL',
    date_from,
    date_to,
    sort_by = 'newest',
    page = 1,
    page_size = 10,
  } = params;

  let filtered = articlesStore.filter((a) => !a.deleted_at);

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.slug && a.slug.toLowerCase().includes(q)) ||
        (a.source_url && a.source_url.toLowerCase().includes(q))
    );
  }

  if (status !== 'ALL') {
    filtered = filtered.filter((a) => a.status === status);
  }

  if (source_id !== 'ALL') {
    filtered = filtered.filter((a) => a.source_id === source_id);
  }

  if (category_id !== 'ALL') {
    filtered = filtered.filter((a) => a.category_id === category_id);
  }

  if (author_id !== 'ALL') {
    filtered = filtered.filter((a) => a.author_id === author_id || a.author_name === author_id);
  }

  if (duplicate_status !== 'ALL') {
    filtered = filtered.filter((a) => a.duplicate_status === duplicate_status);
  }

  if (ai_status !== 'ALL') {
    if (ai_status === 'HAS_AI') {
      filtered = filtered.filter((a) => Boolean(a.ai_headline || a.ai_content || a.status === 'AI_DRAFT'));
    } else if (ai_status === 'NO_AI') {
      filtered = filtered.filter((a) => !a.ai_headline && !a.ai_content && a.status !== 'AI_DRAFT');
    }
  }

  if (date_from) {
    const fromTime = new Date(date_from).getTime();
    filtered = filtered.filter((a) => new Date(a.created_at).getTime() >= fromTime);
  }

  if (date_to) {
    const toTime = new Date(date_to).getTime();
    filtered = filtered.filter((a) => new Date(a.created_at).getTime() <= toTime);
  }

  // Sorting
  filtered.sort((a, b) => {
    switch (sort_by) {
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'recently_updated':
        return new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime();
      case 'recently_imported':
        return new Date(b.imported_at || b.created_at).getTime() - new Date(a.imported_at || a.created_at).getTime();
      case 'scheduled':
        return new Date(a.scheduled_at || 0).getTime() - new Date(b.scheduled_at || 0).getTime();
      case 'most_viewed':
        return (b.view_count || 0) - (a.view_count || 0);
      case 'newest':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / page_size) || 1;
  const paginatedArticles = filtered.slice((page - 1) * page_size, page * page_size);

  return {
    articles: paginatedArticles,
    totalCount,
    page,
    pageSize: page_size,
    totalPages,
  };
}

export async function getAllArticlesAdmin(): Promise<Article[]> {
  const result = await getPaginatedArticlesAdmin({ page: 1, page_size: 1000 });
  return result.articles;
}

// --- ARTICLE SAVE & VERSIONING (PHASE 4) ---

export async function checkSlugExists(slug: string, excludeArticleId?: string): Promise<boolean> {
  const found = articlesStore.find(
    (a) => a.slug.toLowerCase() === slug.toLowerCase() && a.id !== excludeArticleId && !a.deleted_at
  );
  return Boolean(found);
}

export async function generateUniqueSlug(title: string, excludeArticleId?: string): Promise<string> {
  let baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!baseSlug) baseSlug = 'article';

  let candidate = baseSlug;
  let counter = 1;

  while (await checkSlugExists(candidate, excludeArticleId)) {
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }

  return candidate;
}

export async function createSlugRedirect(articleId: string, oldSlug: string, newSlug: string): Promise<SlugRedirect> {
  const redirect: SlugRedirect = {
    id: `redir-${Date.now()}`,
    article_id: articleId,
    old_slug: oldSlug,
    new_slug: newSlug,
    created_at: new Date().toISOString(),
  };
  slugRedirectsStore.push(redirect);
  return redirect;
}

export async function createArticleVersion(
  articleId: string,
  data: Partial<Article>,
  sourceType: 'AI' | 'EDITOR' | 'SYSTEM' = 'EDITOR',
  createdBy: string = 'Editor'
): Promise<ArticleVersion> {
  const existingVersions = articleVersionsStore.filter((v) => v.article_id === articleId);
  const nextVersionNumber = existingVersions.length + 1;

  const newVersion: ArticleVersion = {
    id: `ver-${Date.now()}-${nextVersionNumber}`,
    article_id: articleId,
    version_number: nextVersionNumber,
    title: data.title || 'Untitled',
    excerpt: data.excerpt || '',
    content: data.content || '',
    seo_title: data.seo_title,
    meta_description: data.meta_description,
    created_by: createdBy,
    source_type: sourceType,
    created_at: new Date().toISOString(),
  };

  articleVersionsStore.push(newVersion);
  return newVersion;
}

export async function getArticleVersions(articleId: string): Promise<ArticleVersion[]> {
  return articleVersionsStore
    .filter((v) => v.article_id === articleId)
    .sort((a, b) => b.version_number - a.version_number);
}

export async function restoreArticleVersion(articleId: string, versionId: string): Promise<Article | null> {
  const targetVersion = articleVersionsStore.find((v) => v.id === versionId && v.article_id === articleId);
  if (!targetVersion) return null;

  const article = articlesStore.find((a) => a.id === articleId);
  if (!article) return null;

  // Update article content from version
  article.title = targetVersion.title;
  article.excerpt = targetVersion.excerpt || article.excerpt;
  article.content = targetVersion.content;
  if (targetVersion.seo_title) article.seo_title = targetVersion.seo_title;
  if (targetVersion.meta_description) article.meta_description = targetVersion.meta_description;
  article.updated_at = new Date().toISOString();

  // Restoring creates a NEW version snapshot rather than destroying history
  await createArticleVersion(articleId, article, 'EDITOR', 'Version Restored');

  await logAuditAction('RESTORE_VERSION', 'Article', articleId, {
    restored_version_number: targetVersion.version_number,
    version_id: versionId,
  });

  return article;
}

export async function saveArticle(articleData: Partial<Article>, createVersion = true): Promise<Article> {
  const now = new Date().toISOString();

  // If slug is changing on existing published article, handle URL protection redirect
  if (articleData.id) {
    const existing = articlesStore.find((a) => a.id === articleData.id);
    if (existing && existing.status === 'PUBLISHED' && articleData.slug && articleData.slug !== existing.slug) {
      await createSlugRedirect(articleData.id, existing.slug, articleData.slug);
    }
  }

  // Calculate word count
  const calculatedWordCount = articleData.content
    ? articleData.content.replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length
    : 0;

  if (articleData.id) {
    const idx = articlesStore.findIndex((a) => a.id === articleData.id);
    if (idx !== -1) {
      const prev = articlesStore[idx];
      const updatedArticle: Article = {
        ...prev,
        ...articleData,
        word_count: calculatedWordCount || prev.word_count || 0,
        updated_at: now,
      };

      articlesStore[idx] = updatedArticle;

      if (createVersion) {
        await createArticleVersion(updatedArticle.id, updatedArticle, 'EDITOR', updatedArticle.author_name || 'Editor');
      }

      return updatedArticle;
    }
  }

  // Create New Article
  const newSlug = articleData.slug || (await generateUniqueSlug(articleData.title || 'Untitled'));
  const newArticle: Article = {
    id: articleData.id || `art-${Date.now()}`,
    title: articleData.title || 'Untitled',
    slug: newSlug,
    excerpt: articleData.excerpt || '',
    content: articleData.content || '',
    featured_image: articleData.featured_image || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
    image_alt_text: articleData.image_alt_text || articleData.title,
    caption: articleData.caption,
    author_id: articleData.author_id || 'auth-1',
    author_name: articleData.author_name || 'Palghar News Desk',
    category_id: articleData.category_id || 'cat-1',
    category_name: articleData.category_name || 'Technology',
    category_slug: articleData.category_slug || 'technology',
    source_id: articleData.source_id,
    source_attribution: articleData.source_attribution || 'Source: Palghar Khabar Reporting',
    source_url: articleData.source_url,
    status: articleData.status || 'PENDING_REVIEW',
    duplicate_status: articleData.duplicate_status || 'UNIQUE',
    writing_mode: articleData.writing_mode || 'STANDARD',
    word_count: calculatedWordCount || 350,
    seo_title: articleData.seo_title || articleData.title,
    meta_description: articleData.meta_description || articleData.excerpt,
    canonical_url: articleData.canonical_url,
    robots: articleData.robots || 'index, follow',
    og_title: articleData.og_title || articleData.title,
    og_description: articleData.og_description || articleData.excerpt,
    og_image: articleData.og_image || articleData.featured_image,
    is_featured: articleData.is_featured || false,
    is_breaking: articleData.is_breaking || false,
    is_trending: articleData.is_trending || false,
    trending_score: articleData.trending_score || 50.0,
    view_count: articleData.view_count || 0,
    published_at: articleData.status === 'PUBLISHED' ? now : articleData.published_at,
    created_at: now,
    updated_at: now,
    tags: articleData.tags || ['News'],
  };

  articlesStore.unshift(newArticle);

  if (createVersion) {
    await createArticleVersion(newArticle.id, newArticle, 'EDITOR', newArticle.author_name || 'Editor');
  }

  return newArticle;
}

// --- ARTICLE STATUS WORKFLOW (PHASE 4) ---

export async function approveArticle(id: string, approvedBy = 'Editor'): Promise<Article | null> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return null;

  article.status = 'APPROVED';
  article.approved_by = approvedBy;
  article.approved_at = new Date().toISOString();
  article.updated_at = new Date().toISOString();

  await logPublishingAction(id, 'APPROVE', 'SUCCESS', approvedBy);
  await logAuditAction('APPROVE_ARTICLE', 'Article', id, { title: article.title, approved_by: approvedBy });

  return article;
}

export async function rejectArticle(id: string, reason: string, rejectedBy = 'Editor'): Promise<Article | null> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return null;

  article.status = 'REJECTED';
  article.rejected_by = rejectedBy;
  article.rejected_at = new Date().toISOString();
  article.rejection_reason = reason;
  article.updated_at = new Date().toISOString();

  await logPublishingAction(id, 'REJECT', 'SUCCESS', rejectedBy, undefined, { reason });
  await logAuditAction('REJECT_ARTICLE', 'Article', id, { title: article.title, rejected_by: rejectedBy, reason });

  return article;
}

export async function publishArticle(id: string, publishedBy = 'Admin'): Promise<{ success: boolean; article?: Article; error?: string }> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return { success: false, error: 'Article not found' };

  const settings = await getPublishingSettings();

  // Validate server-side approval requirement
  if (settings.require_approval && article.status !== 'APPROVED' && publishedBy !== 'Admin') {
    return { success: false, error: 'Article must be APPROVED before publishing according to publishing settings.' };
  }

  // Content validation
  if (!article.title || !article.content) {
    return { success: false, error: 'Title and Content are required before publishing.' };
  }

  const now = new Date().toISOString();
  article.status = 'PUBLISHED';
  article.published_at = article.published_at || now;
  article.updated_at = now;

  await logPublishingAction(id, 'PUBLISH', 'SUCCESS', publishedBy);
  await logAuditAction('PUBLISH_ARTICLE', 'Article', id, { title: article.title, published_by: publishedBy });

  return { success: true, article };
}

export async function scheduleArticle(id: string, scheduledFor: string, scheduledBy = 'Admin'): Promise<{ success: boolean; scheduledPost?: ScheduledPost; error?: string }> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return { success: false, error: 'Article not found' };

  article.status = 'SCHEDULED';
  article.scheduled_at = scheduledFor;
  article.updated_at = new Date().toISOString();

  const scheduledPost: ScheduledPost = {
    id: `sched-${Date.now()}`,
    article_id: id,
    scheduled_for: scheduledFor,
    status: 'PENDING',
    created_by: scheduledBy,
    created_at: new Date().toISOString(),
  };

  scheduledPostsStore.push(scheduledPost);

  await logPublishingAction(id, 'SCHEDULE', 'SUCCESS', scheduledBy, scheduledPost.id, { scheduled_for: scheduledFor });
  await logAuditAction('SCHEDULE_ARTICLE', 'Article', id, { title: article.title, scheduled_for: scheduledFor });

  return { success: true, scheduledPost };
}

export async function unpublishArticle(id: string, performedBy = 'Admin'): Promise<Article | null> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return null;

  article.status = 'APPROVED';
  article.updated_at = new Date().toISOString();

  await logPublishingAction(id, 'UNPUBLISH', 'SUCCESS', performedBy);
  await logAuditAction('UNPUBLISH_ARTICLE', 'Article', id, { title: article.title });

  return article;
}

export async function archiveArticle(id: string, performedBy = 'Admin'): Promise<Article | null> {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return null;

  article.status = 'ARCHIVED';
  article.updated_at = new Date().toISOString();

  await logPublishingAction(id, 'ARCHIVE', 'SUCCESS', performedBy);
  await logAuditAction('ARCHIVE_ARTICLE', 'Article', id, { title: article.title });

  return article;
}

export async function softDeleteArticle(id: string, deletedBy = 'Admin'): Promise<boolean> {
  const article = articlesStore.find((a) => a.id === id);
  if (article) {
    article.deleted_at = new Date().toISOString();
    article.deleted_by = deletedBy;
    await logAuditAction('DELETE_ARTICLE', 'Article', id, { title: article.title, soft_deleted: true });
    return true;
  }
  return false;
}

export async function bulkArticleAction(
  action: 'ARCHIVE' | 'REJECT' | 'ASSIGN_CATEGORY' | 'ASSIGN_AUTHOR' | 'ADD_TAG' | 'REMOVE_TAG',
  articleIds: string[],
  payload?: any
): Promise<{ success: boolean; updatedCount: number }> {
  let count = 0;
  for (const id of articleIds) {
    const art = articlesStore.find((a) => a.id === id);
    if (!art) continue;

    switch (action) {
      case 'ARCHIVE':
        art.status = 'ARCHIVED';
        art.updated_at = new Date().toISOString();
        count++;
        break;
      case 'REJECT':
        art.status = 'REJECTED';
        art.rejection_reason = payload?.reason || 'Bulk rejected by editor';
        art.updated_at = new Date().toISOString();
        count++;
        break;
      case 'ASSIGN_CATEGORY':
        if (payload?.category_id) {
          const cat = categoriesStore.find((c) => c.id === payload.category_id);
          if (cat) {
            art.category_id = cat.id;
            art.category_name = cat.name;
            art.category_slug = cat.slug;
            art.updated_at = new Date().toISOString();
            count++;
          }
        }
        break;
      case 'ASSIGN_AUTHOR':
        if (payload?.author_id) {
          const aut = authorsStore.find((a) => a.id === payload.author_id);
          if (aut) {
            art.author_id = aut.id;
            art.author_name = aut.name;
            art.updated_at = new Date().toISOString();
            count++;
          }
        }
        break;
      case 'ADD_TAG':
        if (payload?.tag) {
          art.tags = Array.from(new Set([...(art.tags || []), payload.tag]));
          art.updated_at = new Date().toISOString();
          count++;
        }
        break;
      case 'REMOVE_TAG':
        if (payload?.tag) {
          art.tags = (art.tags || []).filter((t) => t.toLowerCase() !== payload.tag.toLowerCase());
          art.updated_at = new Date().toISOString();
          count++;
        }
        break;
    }
  }

  await logAuditAction('BULK_ARTICLE_ACTION', 'Article', 'multiple', { action, count, articleIds });
  return { success: true, updatedCount: count };
}

export async function updateArticleStatus(id: string, status: ArticleStatus): Promise<Article | null> {
  const article = articlesStore.find((a) => a.id === id);
  if (article) {
    article.status = status;
    article.updated_at = new Date().toISOString();
    if (status === 'PUBLISHED' && !article.published_at) {
      article.published_at = new Date().toISOString();
    }
  }

  if (supabase) {
    await supabase
      .from('articles')
      .update({
        status,
        updated_at: new Date().toISOString(),
        published_at: status === 'PUBLISHED' ? new Date().toISOString() : undefined,
      })
      .eq('id', id);
  }

  return article || null;
}

// --- AUTHORS (PHASE 4) ---

export async function getAuthors(): Promise<Author[]> {
  return authorsStore;
}

export async function saveAuthor(author: Partial<Author>): Promise<Author> {
  if (author.id) {
    const idx = authorsStore.findIndex((a) => a.id === author.id);
    if (idx !== -1) {
      authorsStore[idx] = { ...authorsStore[idx], ...author, updated_at: new Date().toISOString() };
      return authorsStore[idx];
    }
  }

  const slug = author.slug || author.name?.toLowerCase().replace(/\s+/g, '-') || `author-${Date.now()}`;
  const newAuthor: Author = {
    id: author.id || `auth-${Date.now()}`,
    name: author.name || 'New Author',
    slug,
    email: author.email || `author-${Date.now()}@palgharkhabar.com`,
    bio: author.bio || '',
    avatar_url: author.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    role: author.role || 'author',
    is_active: author.is_active ?? true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  authorsStore.push(newAuthor);
  return newAuthor;
}

export async function deleteAuthor(id: string): Promise<boolean> {
  authorsStore = authorsStore.filter((a) => a.id !== id);
  return true;
}

// --- CATEGORIES (PHASE 4 UPGRADE) ---

export async function getCategories(): Promise<Category[]> {
  if (supabase) {
    const { data, error } = await supabase.from('categories').select('*').order('display_order');
    if (!error && data) return data as Category[];
  }
  return categoriesStore.filter((c) => c.is_active);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const norm = slug.toLowerCase();
  const cat = categoriesStore.find((c) => c.slug.toLowerCase() === norm);
  return cat || null;
}

export async function saveCategory(category: Partial<Category>): Promise<Category> {
  if (category.id) {
    const idx = categoriesStore.findIndex((c) => c.id === category.id);
    if (idx !== -1) {
      categoriesStore[idx] = { ...categoriesStore[idx], ...category, updated_at: new Date().toISOString() };
      return categoriesStore[idx];
    }
  }
  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name: category.name || 'New Category',
    slug: category.slug || `category-${Date.now()}`,
    description: category.description || '',
    image_url: category.image_url,
    seo_title: category.seo_title,
    seo_description: category.seo_description,
    display_order: category.display_order || categoriesStore.length + 1,
    is_active: category.is_active ?? true,
    created_at: new Date().toISOString(),
  };
  categoriesStore.push(newCat);
  return newCat;
}

export async function deleteCategoryWithReplacement(categoryId: string, replacementCategoryId?: string): Promise<{ success: boolean; affectedArticles: number }> {
  const articlesInCat = articlesStore.filter((a) => a.category_id === categoryId);

  if (articlesInCat.length > 0 && !replacementCategoryId) {
    return { success: false, affectedArticles: articlesInCat.length };
  }

  if (replacementCategoryId) {
    const replacementCat = categoriesStore.find((c) => c.id === replacementCategoryId);
    if (replacementCat) {
      articlesInCat.forEach((a) => {
        a.category_id = replacementCat.id;
        a.category_name = replacementCat.name;
        a.category_slug = replacementCat.slug;
      });
    }
  }

  categoriesStore = categoriesStore.filter((c) => c.id !== categoryId);
  return { success: true, affectedArticles: articlesInCat.length };
}

// --- TAGS (PHASE 4 UPGRADE) ---

export async function getTags(): Promise<Tag[]> {
  return tagsStore;
}

export async function saveTag(tag: Partial<Tag>): Promise<Tag> {
  const nameTrimmed = (tag.name || '').trim();
  const normalizedSlug = tag.slug || nameTrimmed.toLowerCase().replace(/\s+/g, '-');

  // Prevent duplicate tag with different capitalization
  const existing = tagsStore.find(
    (t) => t.slug.toLowerCase() === normalizedSlug.toLowerCase() || t.name.toLowerCase() === nameTrimmed.toLowerCase()
  );

  if (existing) {
    return existing;
  }

  const newTag: Tag = {
    id: tag.id || `tag-${Date.now()}`,
    name: nameTrimmed,
    slug: normalizedSlug,
  };

  tagsStore.push(newTag);
  return newTag;
}

export async function mergeTags(sourceTagId: string, targetTagId: string): Promise<{ success: boolean; updatedArticles: number }> {
  const sourceTag = tagsStore.find((t) => t.id === sourceTagId);
  const targetTag = tagsStore.find((t) => t.id === targetTagId);

  if (!sourceTag || !targetTag) return { success: false, updatedArticles: 0 };

  let count = 0;
  articlesStore.forEach((art) => {
    if (art.tags && art.tags.includes(sourceTag.name)) {
      art.tags = art.tags.filter((t) => t !== sourceTag.name);
      if (!art.tags.includes(targetTag.name)) {
        art.tags.push(targetTag.name);
      }
      count++;
    }
  });

  tagsStore = tagsStore.filter((t) => t.id !== sourceTagId);

  await logAuditAction('MERGE_TAGS', 'Tag', targetTagId, {
    source_tag_name: sourceTag.name,
    target_tag_name: targetTag.name,
    updated_articles_count: count,
  });

  return { success: true, updatedArticles: count };
}

export async function deleteTag(id: string): Promise<boolean> {
  tagsStore = tagsStore.filter((t) => t.id !== id);
  return true;
}

// --- SOURCES ---

export async function getSources(): Promise<Source[]> {
  if (supabase) {
    const { data, error } = await supabase.from('sources').select('*');
    if (!error && data) return data as Source[];
  }
  return sourcesStore;
}

export async function saveSource(source: Partial<Source>): Promise<Source> {
  if (source.id) {
    const idx = sourcesStore.findIndex((s) => s.id === source.id);
    if (idx !== -1) {
      sourcesStore[idx] = { ...sourcesStore[idx], ...source };
      return sourcesStore[idx];
    }
  }
  const newSrc: Source = {
    id: `src-${Date.now()}`,
    name: source.name || 'New Feed Source',
    website_url: source.website_url || 'https://example.com',
    rss_url: source.rss_url,
    api_url: source.api_url,
    source_type: source.source_type || 'RSS',
    language: source.language || 'en',
    country: source.country || 'IN',
    is_active: source.is_active ?? true,
    fetch_interval_minutes: source.fetch_interval_minutes || 15,
    attribution_text: source.attribution_text || `Source: ${source.name}`,
    ai_enabled: source.ai_enabled ?? true,
    auto_publish_enabled: source.auto_publish_enabled ?? false,
    created_at: new Date().toISOString(),
  };
  sourcesStore.push(newSrc);
  return newSrc;
}

export async function updateSource(id: string, updates: Partial<Source>): Promise<Source | null> {
  const idx = sourcesStore.findIndex((s) => s.id === id);
  if (idx !== -1) {
    sourcesStore[idx] = { ...sourcesStore[idx], ...updates };
    return sourcesStore[idx];
  }
  return null;
}

export async function deleteSource(id: string): Promise<boolean> {
  sourcesStore = sourcesStore.filter((s) => s.id !== id);
  return true;
}

// --- AI PROVIDERS & PROMPTS ---

export async function getAIProviders(): Promise<AIProviderConfig[]> {
  return initialAIProviders;
}

export async function saveAIProvider(provider: Partial<AIProviderConfig>): Promise<AIProviderConfig> {
  const id = provider.id || `prov-${Date.now()}`;
  const record: AIProviderConfig = {
    id,
    name: provider.name || 'AI Provider',
    provider: provider.provider || 'OpenAI',
    api_key: provider.api_key || 'sk-demo-key-12345',
    is_enabled: provider.is_enabled ?? true,
    priority: provider.priority || 1,
    default_model: provider.default_model || 'gpt-4o-mini',
  };

  const idx = initialAIProviders.findIndex((p) => p.id === id);
  if (idx >= 0) {
    initialAIProviders[idx] = record;
  } else {
    initialAIProviders.push(record);
  }

  return record;
}

export async function getAIPrompts(): Promise<AIPrompt[]> {
  return initialAIPrompts;
}

export async function saveAIPrompt(prompt: Partial<AIPrompt>): Promise<AIPrompt> {
  const id = prompt.id || `prompt-${Date.now()}`;
  const record: AIPrompt = {
    id,
    prompt_type: prompt.prompt_type || 'NEWS_REWRITE',
    title: prompt.title || 'Custom Prompt',
    system_prompt: prompt.system_prompt || 'Default system prompt',
    user_prompt_template: prompt.user_prompt_template || 'Default user template',
    is_active: prompt.is_active ?? true,
  };

  const idx = initialAIPrompts.findIndex((p) => p.id === id);
  if (idx >= 0) {
    initialAIPrompts[idx] = record;
  } else {
    initialAIPrompts.push(record);
  }

  return record;
}

// --- ADSENSE MONETIZATION ---

export async function getAdSenseSettings(): Promise<AdSenseSettings> {
  return adsenseStore;
}

export async function updateAdSenseSettings(settings: Partial<AdSenseSettings>): Promise<AdSenseSettings> {
  adsenseStore = { ...adsenseStore, ...settings };
  return adsenseStore;
}

// --- PUBLISHING SETTINGS (PHASE 4) ---

export async function getPublishingSettings(): Promise<PublishingSettings> {
  return publishingSettingsStore;
}

export async function updatePublishingSettings(settings: Partial<PublishingSettings>): Promise<PublishingSettings> {
  publishingSettingsStore = { ...publishingSettingsStore, ...settings, updated_at: new Date().toISOString() };
  await logAuditAction('UPDATE_PUBLISHING_SETTINGS', 'PublishingSettings', publishingSettingsStore.id, settings);
  return publishingSettingsStore;
}

// --- AUDIT LOGS & PUBLISHING LOGS (PHASE 4) ---

export async function getAuditLogs(): Promise<AuditLog[]> {
  return auditLogsStore;
}

export async function logAuditAction(action: string, entity: string, entity_id?: string, details?: any): Promise<void> {
  auditLogsStore.unshift({
    id: `log-${Date.now()}`,
    user_email: 'admin@palgharkhabar.com',
    action,
    entity,
    entity_id,
    details,
    created_at: new Date().toISOString(),
  });
}

export async function logPublishingAction(
  articleId: string,
  action: 'PUBLISH' | 'UNPUBLISH' | 'SCHEDULE' | 'RESCHEDULE' | 'ARCHIVE' | 'RESTORE' | 'APPROVE' | 'REJECT',
  status = 'SUCCESS',
  performedBy = 'System',
  scheduledPostId?: string,
  metadata?: Record<string, any>
): Promise<PublishingLog> {
  const log: PublishingLog = {
    id: `publog-${Date.now()}`,
    article_id: articleId,
    action,
    status,
    performed_by: performedBy,
    scheduled_post_id: scheduledPostId,
    metadata,
    created_at: new Date().toISOString(),
  };

  publishingLogsStore.unshift(log);
  return log;
}

export async function getPublishingLogs(articleId?: string): Promise<PublishingLog[]> {
  if (articleId) {
    return publishingLogsStore.filter((l) => l.article_id === articleId);
  }
  return publishingLogsStore;
}

// --- SCHEDULED PUBLISHER PROCESS (PHASE 4) ---

export async function processDueScheduledPosts(): Promise<{ processedCount: number; publishedIds: string[] }> {
  const now = new Date();
  const duePosts = scheduledPostsStore.filter(
    (sp) => sp.status === 'PENDING' && new Date(sp.scheduled_for).getTime() <= now.getTime()
  );

  const publishedIds: string[] = [];

  for (const post of duePosts) {
    // Idempotency lock state transition
    post.status = 'PUBLISHED';
    post.published_at = now.toISOString();

    const publishResult = await publishArticle(post.article_id, `Scheduled Publisher (${post.created_by})`);

    if (publishResult.success) {
      publishedIds.push(post.article_id);
    } else {
      post.status = 'FAILED';
      post.error_message = publishResult.error || 'Failed to publish scheduled article';
    }
  }

  return { processedCount: duePosts.length, publishedIds };
}
