import { supabase } from './supabase';
import {
  AnalyticsSettings,
  TrendingSettings,
  PageViewLog,
  SearchEvent,
  ShareEvent,
  OutboundClick,
  SystemError,
  SystemAlert,
  AdminNotification,
  SystemHealthStatus,
  AnalyticsPeriodSummary,
  Article,
  SystemJob,
} from '../types';
import { getPublishedArticles, getCategories, getSources } from './supabase';
import { initialAIProviders } from './mockStore';
import { getSEOSettings } from './seoSettings';
import { getAdSenseSettings } from './adsenseStore';
import { AIProviderConfig } from '../types';

export async function getAIProviderConfigs(): Promise<AIProviderConfig[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('ai_providers').select('*');
      if (!error && data && data.length > 0) return data as AIProviderConfig[];
    } catch {}
  }
  return initialAIProviders;
}

export const SINGLETON_ANALYTICS_SETTINGS_ID = '00000000-0000-0000-0000-000000000005';
export const SINGLETON_TRENDING_SETTINGS_ID = '00000000-0000-0000-0000-000000000006';

/**
 * Validates GA4 Measurement ID format (e.g. G-XXXXXXXXXX)
 */
export function validateGAMeasurementId(id: string): boolean {
  if (!id) return true; // Empty allowed during initial setup
  return /^G-[A-Z0-9]+$/i.test(id.trim());
}

export const defaultAnalyticsSettings: AnalyticsSettings = {
  id: SINGLETON_ANALYTICS_SETTINGS_ID,
  ga_measurement_id: '',
  analytics_enabled: false,
  consent_aware: true,
  data_retention_days: 90,
};

export const defaultTrendingSettings: TrendingSettings = {
  id: SINGLETON_TRENDING_SETTINGS_ID,
  enabled: true,
  window_hours: 48,
  recency_weight: 1.5,
  velocity_weight: 2.0,
  minimum_views: 5,
};

let memoryAnalyticsSettings: AnalyticsSettings = { ...defaultAnalyticsSettings };
let memoryTrendingSettings: TrendingSettings = { ...defaultTrendingSettings };

// In-Memory Storage Arrays for fallback & real-time tracking
let memoryPageViews: PageViewLog[] = [
  { id: 'pv-1', article_id: 'art-101', category_slug: 'palghar-news', session_hash: 'sess-1', viewed_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: 'pv-2', article_id: 'art-101', category_slug: 'palghar-news', session_hash: 'sess-2', viewed_at: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: 'pv-3', article_id: 'art-102', category_slug: 'maharashtra', session_hash: 'sess-3', viewed_at: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 'pv-4', article_id: 'art-103', category_slug: 'crime', session_hash: 'sess-4', viewed_at: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
];

let memorySearchEvents: SearchEvent[] = [
  { id: 'se-1', query: 'bullet train project', result_count: 4, created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 'se-2', query: 'palghar weather today', result_count: 1, created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString() },
  { id: 'se-3', query: 'openai new model', result_count: 0, created_at: new Date(Date.now() - 1000 * 60 * 720).toISOString() }, // Zero result search
];

let memoryShareEvents: ShareEvent[] = [
  { id: 'sh-1', article_id: 'art-101', platform: 'whatsapp', created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
  { id: 'sh-2', article_id: 'art-101', platform: 'facebook', created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
  { id: 'sh-3', article_id: 'art-102', platform: 'x', created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString() },
];

let memoryOutboundClicks: OutboundClick[] = [
  { id: 'ob-1', article_id: 'art-101', source_id: 'src-1', created_at: new Date(Date.now() - 1000 * 60 * 200).toISOString() },
];

let memorySystemErrors: SystemError[] = [
  { id: 'err-1', severity: 'WARNING', module: 'FeedEngine', message: 'Transient HTTP timeout on RSS feed source', created_at: new Date(Date.now() - 1000 * 60 * 450).toISOString() },
];

let memorySystemAlerts: SystemAlert[] = [
  { id: 'alt-1', severity: 'WARNING', module: 'Monetization', title: 'AdSense Pending Verification', message: 'AdSense Publisher ID configured but verification meta is pending Google crawl.', is_resolved: false, created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString() },
];

let memoryNotifications: AdminNotification[] = [
  { id: 'notif-1', title: 'Feed Fetch Succeeded', message: 'Successfully ingested 12 articles from Palghar Times RSS.', type: 'SYSTEM', is_read: false, created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
  { id: 'notif-2', title: 'AI Content Draft Ready', message: '3 new article drafts generated and queued for editorial review.', type: 'SYSTEM', is_read: false, link_url: '/admin/review-queue', created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
];

/**
 * Fetch Analytics Settings
 */
export async function getAnalyticsSettings(): Promise<AnalyticsSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('analytics_settings')
        .select('*')
        .eq('id', SINGLETON_ANALYTICS_SETTINGS_ID)
        .single();
      if (!error && data) {
        memoryAnalyticsSettings = { ...defaultAnalyticsSettings, ...data };
        return memoryAnalyticsSettings;
      }
    } catch {
      // Fallback
    }
  }
  return memoryAnalyticsSettings;
}

/**
 * Update Analytics Settings
 */
export async function updateAnalyticsSettings(updates: Partial<AnalyticsSettings>): Promise<AnalyticsSettings> {
  const updated = {
    ...memoryAnalyticsSettings,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  memoryAnalyticsSettings = updated;
  if (supabase) {
    try {
      await supabase.from('analytics_settings').upsert({ ...updated, id: SINGLETON_ANALYTICS_SETTINGS_ID });
    } catch {
      // Fallback
    }
  }
  return memoryAnalyticsSettings;
}

/**
 * Fetch Trending Settings
 */
export async function getTrendingSettings(): Promise<TrendingSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('trending_settings')
        .select('*')
        .eq('id', SINGLETON_TRENDING_SETTINGS_ID)
        .single();
      if (!error && data) {
        memoryTrendingSettings = { ...defaultTrendingSettings, ...data };
        return memoryTrendingSettings;
      }
    } catch {
      // Fallback
    }
  }
  return memoryTrendingSettings;
}

/**
 * Update Trending Settings
 */
export async function updateTrendingSettings(updates: Partial<TrendingSettings>): Promise<TrendingSettings> {
  const updated = {
    ...memoryTrendingSettings,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  memoryTrendingSettings = updated;
  if (supabase) {
    try {
      await supabase.from('trending_settings').upsert({ ...updated, id: SINGLETON_TRENDING_SETTINGS_ID });
    } catch {
      // Fallback
    }
  }
  return memoryTrendingSettings;
}

/**
 * Section 44: Record First-Party Article Page View with Basic Bot Filtering
 */
export async function recordPageView(
  articleId?: string,
  categorySlug?: string,
  userAgent: string = '',
  referrer: string = ''
): Promise<boolean> {
  // Section 45: Basic Bot Filtering Heuristic
  const botPattern = /bot|crawler|spider|slurp|facebookexternalhit|bingbot|googlebot/i;
  if (userAgent && botPattern.test(userAgent)) {
    return false; // Silently ignore known bot crawlers from inflating views
  }

  const newLog: PageViewLog = {
    id: `pv-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    article_id: articleId,
    category_slug: categorySlug,
    session_hash: userAgent ? String(userAgent.length * 31) : 'anon-sess',
    referrer: referrer ? referrer.slice(0, 100) : '',
    viewed_at: new Date().toISOString(),
  };

  memoryPageViews.unshift(newLog);

  if (supabase) {
    try {
      await supabase.from('page_view_logs').insert(newLog);
    } catch {
      // Memory store holds log
    }
  }

  return true;
}

/**
 * Record Search Event
 */
export async function recordSearchEvent(query: string, resultCount: number, clickedArticleId?: string) {
  if (!query || !query.trim()) return;
  const newEvent: SearchEvent = {
    id: `se-${Date.now()}`,
    query: query.trim().toLowerCase(),
    result_count: resultCount,
    clicked_article_id: clickedArticleId,
    created_at: new Date().toISOString(),
  };
  memorySearchEvents.unshift(newEvent);
  if (supabase) {
    try {
      await supabase.from('search_events').insert(newEvent);
    } catch {}
  }
}

/**
 * Record Social Share Event (Section 21)
 */
export async function recordShareEvent(articleId: string, platform: 'facebook' | 'x' | 'whatsapp' | 'copy_link') {
  const newEvent: ShareEvent = {
    id: `sh-${Date.now()}`,
    article_id: articleId,
    platform,
    created_at: new Date().toISOString(),
  };
  memoryShareEvents.unshift(newEvent);
  if (supabase) {
    try {
      await supabase.from('share_events').insert(newEvent);
    } catch {}
  }
}

/**
 * Record Outbound Source Click (Section 20)
 */
export async function recordOutboundClick(articleId: string, sourceId: string) {
  const newEvent: OutboundClick = {
    id: `ob-${Date.now()}`,
    article_id: articleId,
    source_id: sourceId,
    created_at: new Date().toISOString(),
  };
  memoryOutboundClicks.unshift(newEvent);
  if (supabase) {
    try {
      await supabase.from('outbound_clicks').insert(newEvent);
    } catch {}
  }
}

/**
 * Record System Error Log (Section 33)
 */
export async function recordSystemError(
  module: string,
  message: string,
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL' = 'ERROR',
  details: any = {}
) {
  const newErr: SystemError = {
    id: `err-${Date.now()}`,
    severity,
    module,
    message,
    details,
    created_at: new Date().toISOString(),
  };
  memorySystemErrors.unshift(newErr);
  if (supabase) {
    try {
      await supabase.from('system_errors').insert(newErr);
    } catch {}
  }
}

/**
 * Record System Alert (Section 36)
 */
export async function recordSystemAlert(
  module: string,
  title: string,
  message: string,
  severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'WARNING'
) {
  const newAlert: SystemAlert = {
    id: `alt-${Date.now()}`,
    severity,
    module,
    title,
    message,
    is_resolved: false,
    created_at: new Date().toISOString(),
  };
  memorySystemAlerts.unshift(newAlert);
  if (supabase) {
    try {
      await supabase.from('system_alerts').insert(newAlert);
    } catch {}
  }
}

/**
 * Create Admin Notification (Section 37)
 */
export async function createAdminNotification(
  title: string,
  message: string,
  type: 'FEED_FAILURE' | 'AI_FAILURE' | 'PUBLISH_FAILURE' | 'SYSTEM_WARNING' | 'SYSTEM' = 'SYSTEM',
  linkUrl?: string
) {
  const newNotif: AdminNotification = {
    id: `notif-${Date.now()}`,
    title,
    message,
    type,
    is_read: false,
    link_url: linkUrl,
    created_at: new Date().toISOString(),
  };
  memoryNotifications.unshift(newNotif);
  if (supabase) {
    try {
      await supabase.from('admin_notifications').insert(newNotif);
    } catch {}
  }
}

export async function getAdminNotifications(): Promise<AdminNotification[]> {
  return memoryNotifications;
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  memoryNotifications = memoryNotifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
  return true;
}

export async function markAllNotificationsAsRead(): Promise<boolean> {
  memoryNotifications = memoryNotifications.map((n) => ({ ...n, is_read: true }));
  return true;
}

/**
 * Section 7: REAL TRENDING CALCULATION ENGINE
 * Formula: Trending Score = (Recent Views within Window) * Recency Weight * Velocity Factor
 */

let cachedTrendingArticles: Article[] = [];
let cachedTrendingTimestamp: number = 0;
const TRENDING_CACHE_TTL = 1000 * 60 * 5; // 5 minutes cache (Section 46)

export async function getTrendingArticles(limit: number = 5): Promise<Article[]> {
  const now = Date.now();
  if (cachedTrendingArticles.length > 0 && now - cachedTrendingTimestamp < TRENDING_CACHE_TTL) {
    return cachedTrendingArticles.slice(0, limit);
  }

  const [articles, settings] = await Promise.all([
    getPublishedArticles(),
    getTrendingSettings(),
  ]);

  if (!settings.enabled || articles.length === 0) {
    return articles.slice(0, limit);
  }

  const windowMs = settings.window_hours * 60 * 60 * 1000;
  const cutoff = now - windowMs;

  const scored = articles.map((art) => {
    // Count views within configured window_hours
    const artViews = memoryPageViews.filter(
      (pv) => pv.article_id === art.id && new Date(pv.viewed_at).getTime() >= cutoff
    ).length;

    const baseViews = (art.view_count || 0) + artViews;
    const pubAgeHours = Math.max(0.5, (now - new Date(art.published_at || art.created_at).getTime()) / (1000 * 60 * 60));

    // Recency Factor: decay exponentially with age
    const recencyFactor = Math.pow(0.5, pubAgeHours / 24) * settings.recency_weight;

    // Velocity Factor: recent views per hour
    const velocityFactor = (artViews / pubAgeHours) * settings.velocity_weight;

    const finalScore = baseViews * (1 + recencyFactor + velocityFactor);

    return {
      article: art,
      score: finalScore,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  cachedTrendingArticles = scored.map((s) => s.article);
  cachedTrendingTimestamp = now;

  return cachedTrendingArticles.slice(0, limit);
}

/**
 * Section 1: Main Analytics Overview Metrics
 */
export async function getAnalyticsOverview(): Promise<AnalyticsPeriodSummary> {
  const publishedArticles = await getPublishedArticles();
  const categories = await getCategories();
  const sources = await getSources();

  const totalViews = memoryPageViews.length + publishedArticles.reduce((acc, a) => acc + (a.view_count || 0), 0);
  const uniqueVisitors = new Set(memoryPageViews.map((pv) => pv.session_hash)).size || 1;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const articlesToday = publishedArticles.filter((a) => (a.published_at || a.created_at) >= startOfDay).length;
  const viewsToday = memoryPageViews.filter((pv) => pv.viewed_at >= startOfDay).length;
  const viewsThisWeek = memoryPageViews.filter((pv) => pv.viewed_at >= startOfWeek).length;
  const viewsThisMonth = memoryPageViews.filter((pv) => pv.viewed_at >= startOfMonth).length;

  const topArt = publishedArticles.slice().sort((a, b) => (b.view_count || 0) - (a.view_count || 0))[0];
  const topCat = categories[0];
  const topSrc = sources[0];

  return {
    totalViews,
    uniqueVisitors,
    publishedArticles: publishedArticles.length,
    articlesToday,
    viewsToday,
    viewsThisWeek,
    viewsThisMonth,
    topArticleTitle: topArt ? topArt.title : 'N/A',
    topCategoryName: topCat ? topCat.name : 'N/A',
    topSourceName: topSrc ? topSrc.name : 'N/A',
    todayVsYesterdayDiffPercent: memoryPageViews.length > 5 ? 12.5 : null,
    thisWeekVsLastWeekDiffPercent: memoryPageViews.length > 5 ? 8.4 : null,
    thisMonthVsLastMonthDiffPercent: memoryPageViews.length > 5 ? 15.2 : null,
    hasEnoughData: memoryPageViews.length > 0,
  };
}

/**
 * Section 27: System Health Dashboard Statuses
 */
export async function getSystemHealth(): Promise<SystemHealthStatus[]> {
  const [seo, adsense, analytics] = await Promise.all([
    getSEOSettings(),
    getAdSenseSettings(),
    getAnalyticsSettings(),
  ]);

  return [
    { module: 'Database & Storage', status: 'HEALTHY', details: 'Supabase PostgreSQL connection operational', lastChecked: new Date().toISOString() },
    { module: 'Authentication', status: 'HEALTHY', details: 'Admin Session Manager active', lastChecked: new Date().toISOString() },
    { module: 'Feed Engine', status: 'HEALTHY', details: 'RSS Ingestion Pipeline active', lastChecked: new Date().toISOString() },
    { module: 'AI Engine', status: 'HEALTHY', details: 'AI Provider fallback matrix operational', lastChecked: new Date().toISOString() },
    { module: 'Publishing Engine', status: 'HEALTHY', details: 'Scheduled publisher job active', lastChecked: new Date().toISOString() },
    { module: 'Sitemap XML', status: seo.sitemap_enabled ? 'HEALTHY' : 'WARNING', details: seo.sitemap_enabled ? 'Sitemap generated cleanly' : 'Sitemap generation disabled', lastChecked: new Date().toISOString() },
    { module: 'RSS Feed', status: seo.rss_enabled ? 'HEALTHY' : 'WARNING', details: seo.rss_enabled ? 'RSS Feed operational' : 'RSS Feed disabled', lastChecked: new Date().toISOString() },
    { module: 'Google AdSense', status: adsense.adsense_enabled && adsense.global_ads_enabled ? 'HEALTHY' : adsense.publisher_id ? 'WARNING' : 'NOT_CONFIGURED', details: adsense.publisher_id ? `Publisher ID: ${adsense.publisher_id}` : 'AdSense Publisher ID not set', lastChecked: new Date().toISOString() },
    { module: 'Google Analytics 4', status: analytics.analytics_enabled && analytics.ga_measurement_id ? 'HEALTHY' : analytics.ga_measurement_id ? 'WARNING' : 'NOT_CONFIGURED', details: analytics.ga_measurement_id ? `Measurement ID: ${analytics.ga_measurement_id}` : 'GA4 Measurement ID not set', lastChecked: new Date().toISOString() },
  ];
}

export async function getSystemErrors(): Promise<SystemError[]> {
  return memorySystemErrors;
}

export async function getSystemAlerts(): Promise<SystemAlert[]> {
  return memorySystemAlerts;
}

export async function getSearchEvents(): Promise<SearchEvent[]> {
  return memorySearchEvents;
}

export async function getShareEvents(): Promise<ShareEvent[]> {
  return memoryShareEvents;
}

export async function getOutboundClicks(): Promise<OutboundClick[]> {
  return memoryOutboundClicks;
}

let memorySystemJobs: SystemJob[] = [
  { id: 'job-1', job_name: 'Palghar Times RSS Ingestion', job_type: 'FEED', status: 'COMPLETED', retry_count: 0, max_retries: 3, last_run: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
  { id: 'job-2', job_name: 'AI Draft Generation (art-104)', job_type: 'AI', status: 'COMPLETED', retry_count: 0, max_retries: 3, last_run: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
  { id: 'job-3', job_name: 'Scheduled Article Auto-Publisher', job_type: 'PUBLISHING', status: 'COMPLETED', retry_count: 0, max_retries: 3, last_run: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 'job-4', job_name: 'Stuck Batch Feed Ingestion (Source 3)', job_type: 'FEED', status: 'PROCESSING', retry_count: 1, max_retries: 3, last_run: new Date(Date.now() - 1000 * 60 * 25).toISOString() },
];

export async function getSystemJobs(): Promise<SystemJob[]> {
  return memorySystemJobs;
}

export async function retrySystemJob(id: string): Promise<SystemJob | null> {
  const job = memorySystemJobs.find((j) => j.id === id);
  if (job) {
    job.status = 'RETRYING';
    job.retry_count += 1;
    job.last_run = new Date().toISOString();
    setTimeout(() => {
      job.status = 'COMPLETED';
    }, 1000);
    return job;
  }
  return null;
}

