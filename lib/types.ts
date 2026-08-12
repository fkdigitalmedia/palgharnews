export type UserRole = 'admin' | 'editor' | 'author';

export type SourceType = 'RSS' | 'ATOM' | 'JSON_API';

export type HealthStatus = 'HEALTHY' | 'WARNING' | 'FAILED';

export type ArticleStatus = 
  | 'IMPORTED'
  | 'PROCESSING'
  | 'AI_DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'SCHEDULED'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'ARCHIVED'
  | 'FAILED';

export type DuplicateStatus = 'UNIQUE' | 'POSSIBLE_DUPLICATE' | 'DUPLICATE';

export type WritingMode = 'BREAKING' | 'SHORT' | 'STANDARD' | 'DETAILED';

export type VersionSourceType = 'AI' | 'EDITOR' | 'SYSTEM';

export type ScheduledStatus = 'PENDING' | 'PUBLISHED' | 'CANCELLED' | 'FAILED';

export type PublishingAction = 
  | 'PUBLISH'
  | 'UNPUBLISH'
  | 'SCHEDULE'
  | 'RESCHEDULE'
  | 'ARCHIVE'
  | 'RESTORE'
  | 'APPROVE'
  | 'REJECT';

export type JobType = 
  | 'FEED_FETCH'
  | 'AI_PROCESS'
  | 'DUPLICATE_CHECK'
  | 'ARTICLE_PUBLISH'
  | 'SITEMAP_UPDATE'
  | 'RSS_UPDATE';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  seo_title?: string;
  seo_description?: string;
  display_order: number;
  is_active: boolean;
  article_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
}

export interface Author {
  id: string;
  name: string;
  slug: string;
  bio?: string;
  avatar_url?: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Source {
  id: string;
  name: string;
  website_url: string;
  rss_url?: string;
  feed_url?: string;
  api_url?: string;
  source_type: SourceType;
  language: string;
  country: string;
  default_category_id?: string;
  is_active: boolean;
  fetch_interval_minutes: number;
  attribution_text: string;
  ai_enabled: boolean;
  auto_publish_enabled: boolean;
  health_status?: HealthStatus;
  last_fetched_at?: string;
  last_success_at?: string;
  last_error_at?: string;
  last_error_message?: string;
  trusted_for_automation?: boolean;
  created_at?: string;
}

export interface SourceFeedItem {
  id: string;
  source_id: string;
  external_id?: string;
  external_url: string;
  original_title: string;
  original_description?: string;
  original_content?: string;
  original_pub_date?: string;
  original_author?: string;
  original_image_url?: string;
  duplicate_status: DuplicateStatus;
  import_timestamp: string;
}

export interface ArticleVersion {
  id: string;
  article_id: string;
  version_number: number;
  title: string;
  excerpt?: string;
  content: string;
  seo_title?: string;
  meta_description?: string;
  created_by?: string;
  source_type: VersionSourceType;
  created_at: string;
}

export interface ScheduledPost {
  id: string;
  article_id: string;
  scheduled_for: string;
  status: ScheduledStatus;
  created_by?: string;
  created_at: string;
  published_at?: string;
  error_message?: string;
}

export interface PublishingLog {
  id: string;
  article_id: string;
  action: PublishingAction;
  status: string;
  performed_by?: string;
  scheduled_post_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface SlugRedirect {
  id: string;
  article_id: string;
  old_slug: string;
  new_slug: string;
  created_at: string;
}

export interface PublishingSettings {
  id: string;
  require_approval: boolean;
  default_author_id?: string;
  default_category_id?: string;
  allow_scheduling: boolean;
  require_source_attribution: boolean;
  require_featured_image: boolean;
  require_seo_metadata: boolean;
  default_timezone: string;
  updated_at?: string;
}

export interface Article {
  id: string;
  title: string;
  original_title?: string;
  slug: string;
  excerpt: string;
  original_description?: string;
  content: string;
  original_content?: string;
  external_url?: string;
  external_id?: string;
  featured_image?: string;
  image_alt_text?: string;
  caption?: string;
  author_id?: string;
  author_name?: string;
  category_id?: string;
  category_name?: string;
  category_slug?: string;
  source_id?: string;
  source_name?: string;
  source_website?: string;
  source_attribution: string;
  source_url?: string;
  original_pub_date?: string;
  original_author?: string;
  original_image_url?: string;
  imported_at?: string;
  status: ArticleStatus;
  duplicate_status: DuplicateStatus;
  writing_mode?: WritingMode;
  word_count?: number;

  // AI draft preservation
  ai_headline?: string;
  ai_summary?: string;
  ai_content?: string;
  ai_suggested_category?: string;
  ai_suggested_tags?: string[];
  ai_facts?: Record<string, any> | string[];
  ai_uncertainties?: string[];

  // SEO fields
  seo_title?: string;
  meta_description?: string;
  canonical_url?: string;
  robots?: string;
  robots_index?: 'index' | 'noindex';
  robots_follow?: 'follow' | 'nofollow';
  og_title?: string;
  og_description?: string;
  og_image?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;

  // Publishing & Review workflow fields
  approved_by?: string;
  approved_at?: string;
  rejected_by?: string;
  rejected_at?: string;
  rejection_reason?: string;
  deleted_at?: string;
  deleted_by?: string;

  is_featured?: boolean;
  is_breaking?: boolean;
  is_trending?: boolean;
  trending_score?: number;
  view_count?: number;

  published_at?: string;
  scheduled_at?: string;
  created_at: string;
  updated_at?: string;
  tags?: string[];
  ads_enabled?: boolean | null;
}

export interface SEOSettings {
  id: string;
  site_title: string;
  site_description: string;
  default_meta_title: string;
  default_meta_description: string;
  default_og_image: string;
  twitter_handle: string;
  organization_name: string;
  organization_logo: string;
  canonical_base_url: string;
  robots_enabled: boolean;
  sitemap_enabled: boolean;
  rss_enabled: boolean;
  google_search_console_verification: string;
  bing_verification: string;
  title_template_homepage: string;
  title_template_category: string;
  title_template_article: string;
  title_template_author: string;
  title_template_tag: string;
  robots_txt_content: string;
  created_at?: string;
  updated_at?: string;
}

export type IndexingStatusType =
  | 'PUBLISHED'
  | 'IN_SITEMAP'
  | 'NOT_IN_SITEMAP'
  | 'CANONICAL_WARNING'
  | 'NOINDEX'
  | 'ORPHANED';

export type SEOIssueSeverity = 'INFO' | 'WARNING' | 'ERROR';

export interface SEOIssue {
  id: string;
  severity: SEOIssueSeverity;
  category: string;
  message: string;
  entityType?: 'article' | 'category' | 'author' | 'tag' | 'global';
  entityId?: string;
  entityTitle?: string;
}

export interface SEOAuditSummary {
  healthScore: number;
  totalArticles: number;
  publishedArticles: number;
  indexedReadyArticles: number;
  missingMetadataCount: number;
  missingCanonicalCount: number;
  noindexArticlesCount: number;
  orphanArticlesCount: number;
  duplicateTitlesCount: number;
  duplicateDescriptionsCount: number;
  sitemapStatus: 'HEALTHY' | 'WARNING' | 'DISABLED';
  rssStatus: 'HEALTHY' | 'WARNING' | 'DISABLED';
  robotsStatus: 'HEALTHY' | 'WARNING' | 'BLOCKING_ALL';
  schemaStatus: 'HEALTHY' | 'WARNING';
  issues: SEOIssue[];
}

export interface AIProviderConfig {
  id: string;
  name: string;
  provider: 'OpenAI' | 'Gemini' | 'OpenRouter' | 'DeepSeek';
  api_key?: string;
  is_enabled: boolean;
  priority: number;
  default_model: string;
}

export interface AIPrompt {
  id: string;
  prompt_type: string;
  title: string;
  system_prompt: string;
  user_prompt_template: string;
  is_active: boolean;
  version?: number;
}

export type AdSenseStatusType =
  | 'NOT_CONFIGURED'
  | 'CONFIGURED'
  | 'ENABLED'
  | 'DISABLED';

export interface AdSenseSettings {
  id: string;
  publisher_id: string;
  verification_code?: string;
  adsense_enabled: boolean;
  global_ads_enabled: boolean;
  auto_ads_enabled: boolean;
  status: AdSenseStatusType;
  max_article_ads: number;
  max_homepage_ads: number;
  max_category_ads: number;
  consent_required: boolean;
  consent_mode: 'EEA_UK' | 'GLOBAL' | 'CUSTOM';
  privacy_region_configuration?: string;
  created_at?: string;
  updated_at?: string;
}

export type PlacementType = 'DISPLAY' | 'IN_FEED' | 'RESPONSIVE';

export interface AdPlacement {
  id: string;
  name: string;
  slug: string;
  description?: string;
  placement_type: PlacementType;
  ad_slot_id: string;
  is_enabled: boolean;
  show_on_mobile: boolean;
  show_on_desktop: boolean;
  priority: number;
  created_at?: string;
  updated_at?: string;
}

export interface AuditLog {
  id: string;
  user_email: string;
  action: string;
  entity: string;
  entity_id?: string;
  details?: Record<string, any>;
  created_at: string;
}

export interface AnalyticsSettings {
  id: string;
  ga_measurement_id: string;
  analytics_enabled: boolean;
  consent_aware: boolean;
  data_retention_days: number;
  created_at?: string;
  updated_at?: string;
}

export interface TrendingSettings {
  id: string;
  enabled: boolean;
  window_hours: number;
  recency_weight: number;
  velocity_weight: number;
  minimum_views: number;
  created_at?: string;
  updated_at?: string;
}

export interface PageViewLog {
  id: string;
  article_id?: string;
  category_slug?: string;
  session_hash?: string;
  user_agent?: string;
  referrer?: string;
  viewed_at: string;
}

export interface SearchEvent {
  id: string;
  query: string;
  result_count: number;
  clicked_article_id?: string;
  created_at: string;
}

export interface ShareEvent {
  id: string;
  article_id: string;
  platform: 'facebook' | 'x' | 'whatsapp' | 'copy_link';
  created_at: string;
}

export interface OutboundClick {
  id: string;
  article_id: string;
  source_id: string;
  created_at: string;
}

export interface SystemError {
  id: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  module: string;
  message: string;
  details?: Record<string, any>;
  created_at: string;
}

export interface SystemAlert {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  module: string;
  title: string;
  message: string;
  is_resolved: boolean;
  resolved_at?: string;
  created_at: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'FEED_FAILURE' | 'AI_FAILURE' | 'PUBLISH_FAILURE' | 'SYSTEM_WARNING' | 'SYSTEM';
  is_read: boolean;
  link_url?: string;
  created_at: string;
}

export interface AutomationSettings {
  id: string;
  global_automation_enabled: boolean;
  auto_ai_processing: boolean;
  auto_publish: boolean;
  max_articles_per_hour: number;
  max_articles_per_day: number;
  daily_ai_budget: number;
  monthly_ai_budget: number;
  telegram_bot_token?: string;
  telegram_channel_id?: string;
  telegram_enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AutomationRuleCondition {
  field: 'source' | 'category' | 'language' | 'article_status' | 'duplicate_status' | 'ai_status' | 'word_count' | 'published_state';
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
  value: string | number | boolean;
}

export interface AutomationRuleAction {
  action_type: 'queue_ai' | 'assign_category' | 'assign_author' | 'add_tag' | 'send_to_review' | 'schedule' | 'translate' | 'notify_admin';
  params?: Record<string, any>;
}

export interface AutomationRule {
  id: string;
  name: string;
  rule_type: string;
  conditions: AutomationRuleCondition[];
  actions: AutomationRuleAction[];
  is_enabled: boolean;
  priority: number;
  created_at?: string;
  updated_at?: string;
}

export interface AutomationLog {
  id: string;
  rule_name?: string;
  article_id?: string;
  action: string;
  status: 'COMPLETED' | 'FAILED' | 'SKIPPED';
  error_message?: string;
  created_at: string;
}

export interface Language {
  id: string;
  name: string;
  code: string;
  native_name: string;
  direction: 'LTR' | 'RTL';
  is_enabled: boolean;
  is_default: boolean;
  created_at?: string;
}

export interface ArticleTranslation {
  id: string;
  article_id: string;
  language_id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  seo_title?: string;
  meta_description?: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED';
  translated_by?: string;
  created_at?: string;
  updated_at?: string;
}

export type SocialPlatformType = 'X' | 'FACEBOOK' | 'TELEGRAM' | 'WHATSAPP' | 'LINKEDIN';
export type SocialPostStatusType = 'DRAFT' | 'PENDING_APPROVAL' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';

export interface SocialPost {
  id: string;
  article_id: string;
  platform: SocialPlatformType;
  content: string;
  status: SocialPostStatusType;
  scheduled_for?: string;
  published_at?: string;
  error_message?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DistributionLog {
  id: string;
  article_id: string;
  platform: string;
  action: 'GENERATED' | 'SENT' | 'PUBLISHED' | 'FAILED';
  status: 'SUCCESS' | 'FAILED';
  external_id?: string;
  error_message?: string;
  created_at: string;
}

export interface SystemJob {
  id: string;
  job_name: string;
  job_type: 'FEED' | 'AI' | 'PUBLISHING' | 'SEO' | 'SOCIAL' | 'TRANSLATION';
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'RETRYING';
  retry_count: number;
  max_retries: number;
  last_run: string;
  error_message?: string;
}

export interface SystemHealthStatus {
  module: string;
  status: 'HEALTHY' | 'WARNING' | 'ERROR' | 'NOT_CONFIGURED';
  details: string;
  lastChecked: string;
}

export interface AnalyticsPeriodSummary {
  totalViews: number;
  uniqueVisitors: number;
  publishedArticles: number;
  articlesToday: number;
  viewsToday: number;
  viewsThisWeek: number;
  viewsThisMonth: number;
  topArticleTitle: string;
  topCategoryName: string;
  topSourceName: string;
  todayVsYesterdayDiffPercent: number | null;
  thisWeekVsLastWeekDiffPercent: number | null;
  thisMonthVsLastMonthDiffPercent: number | null;
  hasEnoughData: boolean;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  seo_title?: string;
  seo_description?: string;
  is_active: boolean;
  article_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ArticleTopic {
  id: string;
  article_id: string;
  topic_id: string;
  is_primary: boolean;
  created_at?: string;
}

export interface InternalLinkSuggestion {
  id: string;
  source_article_id: string;
  target_article_id: string;
  source_article_title?: string;
  target_article_title?: string;
  target_article_slug?: string;
  suggested_anchor: string;
  relevance_score: number;
  status: 'SUGGESTED' | 'ACCEPTED' | 'REJECTED' | 'IGNORED';
  created_at: string;
}

export interface TrackedStory {
  id: string;
  title: string;
  slug: string;
  summary: string;
  is_active: boolean;
  updates_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface StoryUpdate {
  id: string;
  story_id: string;
  article_id?: string;
  update_title: string;
  update_summary: string;
  published_at: string;
}

export interface RedirectRule {
  id: string;
  old_path: string;
  new_path: string;
  status_code: number;
  created_by?: string;
  created_at: string;
}

export interface ContentIdea {
  id: string;
  title: string;
  topic_id?: string;
  category_id?: string;
  topic_name?: string;
  category_name?: string;
  notes?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'IDEA' | 'PLANNED' | 'IN_PROGRESS' | 'PUBLISHED' | 'CANCELLED';
  target_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContentOpportunity {
  query: string;
  search_demand_signal: number;
  existing_coverage: boolean;
  suggested_action: string;
  topic_name?: string;
  score: number;
}

export interface ThinPageReport {
  id: string;
  type: 'CATEGORY' | 'TAG' | 'TOPIC' | 'ARCHIVE';
  title: string;
  slug: string;
  item_count: number;
  recommendation: 'NOINDEX' | 'MERGE' | 'ADD_CONTENT' | 'KEEP_INDEXED';
}

export interface DuplicateArticleReport {
  id: string;
  article_a_id: string;
  article_b_id: string;
  article_a_title: string;
  article_b_title: string;
  similarity_score: number;
  suggested_canonical_url: string;
}

export interface AdInventory {
  id: string;
  name: string;
  slug: string;
  placement_type: string;
  description?: string;
  dimensions: string;
  device: 'ALL' | 'DESKTOP' | 'MOBILE';
  available: boolean;
  base_price: number;
  pricing_model: 'FIXED' | 'CPM' | 'CPC' | 'MONTHLY';
  status: 'ACTIVE' | 'PAUSED' | 'INACTIVE';
  created_at?: string;
  updated_at?: string;
}

export interface Advertiser {
  id: string;
  company_name: string;
  contact_name?: string;
  email?: string;
  website?: string;
  phone?: string;
  notes?: string;
  status: 'LEAD' | 'ACTIVE' | 'PAUSED' | 'INACTIVE';
  created_at?: string;
  updated_at?: string;
}

export interface AdCampaign {
  id: string;
  advertiser_id: string;
  advertiser_name?: string;
  name: string;
  start_date: string;
  end_date: string;
  budget: number;
  pricing_model: 'FIXED' | 'CPM' | 'CPC' | 'MONTHLY';
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  inventory_ids?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface AdCreative {
  id: string;
  campaign_id: string;
  name: string;
  creative_type: 'IMAGE' | 'TEXT' | 'HTML';
  image_url?: string;
  destination_url: string;
  alt_text?: string;
  html_content?: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  created_at?: string;
  updated_at?: string;
}

export interface AdEvent {
  id: string;
  creative_id: string;
  campaign_id: string;
  inventory_id?: string;
  event_type: 'IMPRESSION' | 'CLICK';
  user_agent?: string;
  created_at: string;
}

export interface SponsoredArticle {
  id: string;
  article_id: string;
  article_title?: string;
  advertiser_id?: string;
  sponsor_name: string;
  sponsorship_label: string;
  campaign_id?: string;
  start_date: string;
  end_date?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'EXPIRED';
}

export interface AffiliateLink {
  id: string;
  merchant: string;
  destination_url: string;
  affiliate_url: string;
  label: string;
  status: 'ACTIVE' | 'PAUSED';
  click_count: number;
  created_at?: string;
}

export interface NewsletterSponsorship {
  id: string;
  sponsor_name: string;
  campaign_name: string;
  placement: string;
  start_date: string;
  end_date: string;
  creative_html?: string;
  status: 'SCHEDULED' | 'SENT' | 'CANCELLED';
  created_at?: string;
}

export interface RevenueEntry {
  id: string;
  source: 'ADSENSE' | 'DIRECT_ADVERTISING' | 'SPONSORED_CONTENT' | 'AFFILIATE' | 'NEWSLETTER' | 'OTHER';
  campaign_id?: string;
  amount: number;
  currency: string;
  date: string;
  notes?: string;
  created_at?: string;
}

export interface AdvertiserLead {
  id: string;
  name: string;
  company: string;
  email: string;
  website?: string;
  message?: string;
  placement_interest?: string;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'REJECTED';
  created_at?: string;
}

export interface StoryCluster {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  status: 'ACTIVE' | 'QUIET' | 'RESOLVED' | 'ARCHIVED';
  is_breaking: boolean;
  primary_category_id?: string;
  articles_count?: number;
  facts_count?: number;
  created_at?: string;
  updated_at?: string;
  last_activity_at?: string;
}

export interface StoryClusterArticle {
  id: string;
  cluster_id: string;
  article_id: string;
  article_title?: string;
  article_source?: string;
  relationship: 'PRIMARY' | 'SUPPORTING' | 'FOLLOW_UP' | 'CONTRADICTORY' | 'BACKGROUND';
  confidence: number;
  created_at?: string;
}

export interface StoryFact {
  id: string;
  cluster_id: string;
  fact_text: string;
  fact_type: 'EVENT' | 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'DATE' | 'QUOTE' | 'STATISTIC';
  status: 'SUPPORTED' | 'CONFLICTING' | 'UNVERIFIED' | 'OUTDATED';
  confidence: number;
  sources_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface StoryFactSource {
  id: string;
  fact_id: string;
  article_id?: string;
  evidence_text: string;
  source_url?: string;
  created_at?: string;
}

export interface ArticleContradiction {
  id: string;
  cluster_id?: string;
  claim_a: string;
  source_a_article_id?: string;
  claim_b: string;
  source_b_article_id?: string;
  status: 'UNRESOLVED' | 'VERIFIED_A' | 'VERIFIED_B' | 'IGNORED';
  notes?: string;
  created_at?: string;
}

export interface ArticleCorrection {
  id: string;
  article_id: string;
  article_title?: string;
  reason: string;
  description: string;
  created_by: string;
  created_at?: string;
  published_at?: string;
}

export interface StoryResearchBrief {
  id: string;
  cluster_id: string;
  what_happened: string;
  known_facts: string[];
  unverified_claims: string[];
  key_people: string[];
  key_dates: string[];
  questions_remaining: string[];
  created_at?: string;
}

export interface SystemQueueJob {
  id: string;
  type: 'FEED' | 'AI' | 'TRANSLATION' | 'PUBLISHING' | 'DISTRIBUTION' | 'EXPORT';
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  payload: any;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'RETRYING' | 'CANCELLED';
  attempts: number;
  max_attempts: number;
  locked_at?: string;
  locked_by?: string;
  lease_expires_at?: string;
  started_at?: string;
  completed_at?: string;
  error_message?: string;
  content_hash?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AICacheEntry {
  id: string;
  content_hash: string;
  job_type: string;
  result_json: any;
  created_at?: string;
}

export interface FeatureFlag {
  id: string;
  flag_key: string;
  name: string;
  is_enabled: boolean;
  description?: string;
  created_at?: string;
}

export interface MaintenanceSettings {
  id: string;
  is_enabled: boolean;
  message: string;
  allow_admin_access: boolean;
  updated_at?: string;
}

export interface CircuitBreaker {
  id: string;
  service_name: string;
  failure_count: number;
  status: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  last_failure_at?: string;
  cooldown_until?: string;
  updated_at?: string;
}







