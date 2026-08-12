import {
  Article,
  Category,
  Tag,
  Author,
  SEOAuditSummary,
  SEOIssue,
  IndexingStatusType,
} from '../types';
import { getPublishedArticles, getCategories, getTags, getAuthors } from '../db/supabase';
import { getSEOSettings } from '../db/seoSettings';
import { normalizeCanonicalUrl } from './config';

export interface ArticleIndexingDiagnostic {
  article: Article;
  canonicalUrl: string;
  inSitemap: boolean;
  robotsState: string;
  isNoIndex: boolean;
  internalLinkCount: number;
  isOrphan: boolean;
  pubDateFormatted: string;
  modDateFormatted: string;
  sourceAttribution: string;
  schemaStatus: 'VALID' | 'WARNING' | 'INVALID';
  schemaIssues: string[];
  status: IndexingStatusType;
}

/**
 * Calculates internal discovery link count for an article based on category match, tag matches, and featured placement.
 */
export function calculateInternalLinkCount(
  target: Article,
  allArticles: Article[]
): number {
  let count = 0;
  const publishedOthers = allArticles.filter(
    (a) => a.id !== target.id && a.status === 'PUBLISHED' && !a.deleted_at
  );

  publishedOthers.forEach((other) => {
    // 1. Same category link
    if (
      target.category_id &&
      (other.category_id === target.category_id || other.category_slug === target.category_slug)
    ) {
      count += 1;
    }
    // 2. Shared tags match
    if (target.tags && other.tags) {
      const shared = target.tags.filter((t) => other.tags?.includes(t));
      if (shared.length > 0) {
        count += 1;
      }
    }
  });

  // Home page or breaking featured placement adds discovery paths
  if (target.is_featured || target.is_breaking || target.is_trending) {
    count += 2;
  }

  return count;
}

/**
 * Determines exact indexing status for an article
 */
export function determineArticleIndexingStatus(
  diag: Partial<ArticleIndexingDiagnostic>
): IndexingStatusType {
  if (diag.isNoIndex) {
    return 'NOINDEX';
  }
  if (diag.isOrphan) {
    return 'ORPHANED';
  }
  if (!diag.canonicalUrl || diag.canonicalUrl.includes('localhost')) {
    return 'CANONICAL_WARNING';
  }
  if (!diag.inSitemap) {
    return 'NOT_IN_SITEMAP';
  }
  return 'IN_SITEMAP';
}

/**
 * Generates indexing diagnostic details for a single article
 */
export function getArticleDiagnostic(
  art: Article,
  allArticles: Article[],
  baseUrl: string
): ArticleIndexingDiagnostic {
  const isNoIndex = Boolean(
    art.robots_index === 'noindex' || (art.robots && art.robots.includes('noindex'))
  );

  const internalLinkCount = calculateInternalLinkCount(art, allArticles);
  const isOrphan = internalLinkCount === 0;

  const canonicalUrl = normalizeCanonicalUrl(
    art.canonical_url || `/news/${art.slug}`,
    baseUrl
  );

  const inSitemap = art.status === 'PUBLISHED' && !art.deleted_at && !isNoIndex;

  const schemaIssues: string[] = [];
  if (!art.title) schemaIssues.push('Missing headline');
  if (!art.featured_image) schemaIssues.push('Missing featured image');
  if (!art.published_at && !art.created_at) schemaIssues.push('Missing publication date');

  const schemaStatus =
    schemaIssues.length === 0
      ? 'VALID'
      : schemaIssues.length === 1
      ? 'WARNING'
      : 'INVALID';

  const status = determineArticleIndexingStatus({
    isNoIndex,
    isOrphan,
    canonicalUrl,
    inSitemap,
  });

  return {
    article: art,
    canonicalUrl,
    inSitemap,
    robotsState: isNoIndex ? 'noindex, follow' : 'index, follow',
    isNoIndex: !!isNoIndex,
    internalLinkCount,
    isOrphan,
    pubDateFormatted: new Date(art.published_at || art.created_at).toLocaleDateString(),
    modDateFormatted: new Date(
      art.updated_at || art.published_at || art.created_at
    ).toLocaleDateString(),
    sourceAttribution: art.source_attribution || 'Palghar Khabar News Desk',
    schemaStatus,
    schemaIssues,
    status,
  };
}

/**
 * Executes a complete, deterministic SEO Audit across all published articles, categories, authors, tags, and global settings. (Section 41)
 */
export async function runSEOAudit(): Promise<SEOAuditSummary> {
  const settings = await getSEOSettings();
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  const [articles, categories, tags, authors] = await Promise.all([
    getPublishedArticles(),
    getCategories(),
    getTags(),
    getAuthors(),
  ]);

  const issues: SEOIssue[] = [];
  const publishedArticles = articles.filter(
    (a) => a.status === 'PUBLISHED' && !a.deleted_at
  );

  // 1. Robots Safety Check (Section 9)
  let robotsStatus: 'HEALTHY' | 'WARNING' | 'BLOCKING_ALL' = 'HEALTHY';
  if (settings.robots_txt_content.includes('Disallow: /') && !settings.robots_txt_content.includes('Disallow: /admin')) {
    robotsStatus = 'BLOCKING_ALL';
    issues.push({
      id: 'rob-1',
      severity: 'ERROR',
      category: 'Robots Safety',
      message: 'CRITICAL: robots.txt is currently blocking all search engine crawlers with "Disallow: /"!',
      entityType: 'global',
    });
  }

  // 2. Global Canonical Base URL Check
  if (!settings.canonical_base_url || settings.canonical_base_url.includes('localhost')) {
    issues.push({
      id: 'can-global-1',
      severity: 'ERROR',
      category: 'Canonical System',
      message: 'Canonical base URL is set to localhost or invalid domain. Must configure production domain.',
      entityType: 'global',
    });
  }

  // 3. Search Console Verification Check
  if (!settings.google_search_console_verification) {
    issues.push({
      id: 'gsc-1',
      severity: 'INFO',
      category: 'Search Console',
      message: 'Google Search Console verification meta tag is not configured.',
      entityType: 'global',
    });
  }

  // Tracking counts
  let missingMetadataCount = 0;
  let missingCanonicalCount = 0;
  let noindexArticlesCount = 0;
  let orphanArticlesCount = 0;
  let indexedReadyArticles = 0;

  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();

  // Evaluate each published article
  publishedArticles.forEach((art) => {
    const diag = getArticleDiagnostic(art, articles, baseUrl);

    if (diag.isNoIndex) {
      noindexArticlesCount += 1;
      issues.push({
        id: `noindex-${art.id}`,
        severity: 'INFO',
        category: 'Noindex Control',
        message: `Article "${art.title}" is explicitly marked noindex.`,
        entityType: 'article',
        entityId: art.id,
        entityTitle: art.title,
      });
    } else if (diag.status === 'IN_SITEMAP') {
      indexedReadyArticles += 1;
    }

    if (diag.isOrphan) {
      orphanArticlesCount += 1;
      issues.push({
        id: `orphan-${art.id}`,
        severity: 'WARNING',
        category: 'Orphan Pages',
        message: `Article "${art.title}" has 0 internal discovery links (Orphaned).`,
        entityType: 'article',
        entityId: art.id,
        entityTitle: art.title,
      });
    }

    // Check Metadata completeness
    if (!art.meta_description && !art.excerpt) {
      missingMetadataCount += 1;
      issues.push({
        id: `desc-${art.id}`,
        severity: 'WARNING',
        category: 'Metadata',
        message: `Article "${art.title}" is missing meta description and excerpt.`,
        entityType: 'article',
        entityId: art.id,
        entityTitle: art.title,
      });
    }

    // Check Featured Image
    if (!art.featured_image) {
      issues.push({
        id: `img-${art.id}`,
        severity: 'INFO',
        category: 'Social Image',
        message: `Article "${art.title}" is missing a featured image. Using default site OG image fallback.`,
        entityType: 'article',
        entityId: art.id,
        entityTitle: art.title,
      });
    }

    // Check Canonical
    if (!art.canonical_url) {
      missingCanonicalCount += 1;
    }

    // Duplicate detection tracking
    const cleanTitle = art.title.trim().toLowerCase();
    if (titleMap.has(cleanTitle)) {
      titleMap.get(cleanTitle)!.push(art.title);
    } else {
      titleMap.set(cleanTitle, [art.title]);
    }

    const descStr = (art.meta_description || art.excerpt || '').trim().toLowerCase();
    if (descStr.length > 10) {
      if (descMap.has(descStr)) {
        descMap.get(descStr)!.push(art.title);
      } else {
        descMap.set(descStr, [art.title]);
      }
    }
  });

  // Duplicate Titles Count & Warnings
  let duplicateTitlesCount = 0;
  titleMap.forEach((matches, titleKey) => {
    if (matches.length > 1) {
      duplicateTitlesCount += matches.length - 1;
      issues.push({
        id: `dup-title-${titleKey.slice(0, 15)}`,
        severity: 'ERROR',
        category: 'Duplicate Content',
        message: `Duplicate title detected across ${matches.length} articles: "${matches[0]}"`,
        entityType: 'global',
      });
    }
  });

  // Duplicate Descriptions Count & Warnings
  let duplicateDescriptionsCount = 0;
  descMap.forEach((matches, descKey) => {
    if (matches.length > 1) {
      duplicateDescriptionsCount += matches.length - 1;
      issues.push({
        id: `dup-desc-${descKey.slice(0, 15)}`,
        severity: 'WARNING',
        category: 'Duplicate Content',
        message: `Duplicate meta description shared by ${matches.length} articles.`,
        entityType: 'global',
      });
    }
  });

  // Category Audits
  categories.forEach((cat) => {
    if (cat.is_active && !cat.seo_description && !cat.description) {
      issues.push({
        id: `cat-desc-${cat.id}`,
        severity: 'WARNING',
        category: 'Categories',
        message: `Category "${cat.name}" has no SEO description.`,
        entityType: 'category',
        entityId: cat.id,
        entityTitle: cat.name,
      });
    }
  });

  // Calculate Deterministic Technical SEO Health Score (0-100) (Section 39)
  // Base 100 points, subtract for errors and warnings
  let score = 100;
  issues.forEach((iss) => {
    if (iss.severity === 'ERROR') score -= 15;
    if (iss.severity === 'WARNING') score -= 5;
  });
  if (score < 0) score = 0;

  return {
    healthScore: Math.round(score),
    totalArticles: articles.length,
    publishedArticles: publishedArticles.length,
    indexedReadyArticles,
    missingMetadataCount,
    missingCanonicalCount,
    noindexArticlesCount,
    orphanArticlesCount,
    duplicateTitlesCount,
    duplicateDescriptionsCount,
    sitemapStatus: settings.sitemap_enabled ? 'HEALTHY' : 'DISABLED',
    rssStatus: settings.rss_enabled ? 'HEALTHY' : 'DISABLED',
    robotsStatus,
    schemaStatus: 'HEALTHY',
    issues,
  };
}
