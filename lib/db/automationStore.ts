import { supabase } from './supabase';
import {
  AutomationSettings,
  AutomationRule,
  AutomationLog,
  Language,
  ArticleTranslation,
  SocialPost,
  DistributionLog,
  Article,
} from '../types';

export const SINGLETON_AUTOMATION_SETTINGS_ID = '00000000-0000-0000-0000-000000000007';

export const defaultAutomationSettings: AutomationSettings = {
  id: SINGLETON_AUTOMATION_SETTINGS_ID,
  global_automation_enabled: false, // Default OFF Kill Switch (Section 43)
  auto_ai_processing: false, // Default OFF (Section 5)
  auto_publish: false, // Default OFF (Section 7)
  max_articles_per_hour: 5, // Section 8
  max_articles_per_day: 20,
  daily_ai_budget: 10.00, // Section 44
  monthly_ai_budget: 100.00,
  telegram_bot_token: '',
  telegram_channel_id: '',
  telegram_enabled: false,
};

export const defaultLanguages: Language[] = [
  { id: 'lang-1', name: 'English', code: 'en', native_name: 'English', direction: 'LTR', is_enabled: true, is_default: true },
  { id: 'lang-2', name: 'Hindi', code: 'hi', native_name: 'हिंदी', direction: 'LTR', is_enabled: true, is_default: false },
  { id: 'lang-3', name: 'Marathi', code: 'mr', native_name: 'मराठी', direction: 'LTR', is_enabled: true, is_default: false },
  { id: 'lang-4', name: 'Gujarati', code: 'gu', native_name: 'ગુજરાતી', direction: 'LTR', is_enabled: false, is_default: false },
  { id: 'lang-5', name: 'Bengali', code: 'bn', native_name: 'বাংলা', direction: 'LTR', is_enabled: false, is_default: false },
  { id: 'lang-6', name: 'Tamil', code: 'ta', native_name: 'தமிழ்', direction: 'LTR', is_enabled: false, is_default: false },
  { id: 'lang-7', name: 'Telugu', code: 'te', native_name: 'తెలుగు', direction: 'LTR', is_enabled: false, is_default: false },
  { id: 'lang-8', name: 'Punjabi', code: 'pa', native_name: 'ਪੰਜਾਬੀ', direction: 'LTR', is_enabled: false, is_default: false },
  { id: 'lang-9', name: 'Urdu', code: 'ur', native_name: 'اردو', direction: 'RTL', is_enabled: false, is_default: false },
];

let memoryAutomationSettings: AutomationSettings = { ...defaultAutomationSettings };
let memoryLanguages: Language[] = [...defaultLanguages];

let memoryAutomationRules: AutomationRule[] = [
  {
    id: 'rule-1',
    name: 'Auto-Process Trusted RSS Ingestion',
    rule_type: 'PROCESSING',
    conditions: [
      { field: 'duplicate_status', operator: 'equals', value: 'UNIQUE' },
      { field: 'source', operator: 'contains', value: 'Palghar News' },
    ],
    actions: [
      { action_type: 'queue_ai' },
      { action_type: 'send_to_review' },
    ],
    is_enabled: true,
    priority: 1,
    created_at: new Date().toISOString(),
  },
];

let memoryAutomationLogs: AutomationLog[] = [
  { id: 'log-1', rule_name: 'Auto-Process Trusted RSS Ingestion', article_id: 'art-101', action: 'QUEUED_AI_PROCESSING', status: 'COMPLETED', created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
];

let memoryArticleTranslations: ArticleTranslation[] = [
  {
    id: 'trans-1',
    article_id: 'art-101',
    language_id: 'lang-2', // Hindi
    title: 'पालघर में बुलेट ट्रेन परियोजना ने पकड़ा जोर: वापी-विरार खंड की नई स्थिति रिपोर्ट जारी',
    slug: 'palghar-bullet-train-project-update',
    excerpt: 'पालघर जिले के वापी-विरार खंड में बुलेट ट्रेन भूमि अधिग्रहण और पुल निर्माण कार्य में तेजी आई है।',
    content: '<p>पालघर जिले में भारत की पहली बुलेट ट्रेन परियोजना का निर्माण कार्य तेजी से आगे बढ़ रहा है। राष्ट्रीय उच्च गति रेल निगम लिमिटेड (NHSRCL) ने घोषणा की है कि पालघर खंड में भूमि अधिग्रहण प्रक्रिया 98% पूरी हो चुकी है।</p>',
    seo_title: 'पालघर बुलेट ट्रेन अपडेट | पालघर खबर',
    meta_description: 'पालघर में बुलेट ट्रेन निर्माण कार्य और भूमि अधिग्रहण स्थिति रिपोर्ट।',
    status: 'PUBLISHED',
    translated_by: 'Gemini AI Engine',
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'trans-2',
    article_id: 'art-101',
    language_id: 'lang-3', // Marathi
    title: 'पालघरमध्ये बुलेट ट्रेन प्रकल्पाला गती: वापी-विरार टप्प्याची नवी प्रगती माहिती जाहीर',
    slug: 'palghar-bullet-train-marathi-update',
    excerpt: 'पालघर जिल्ह्यातील वापी-विरार टप्प्यात बुलेट ट्रेन जमीन संपादन आणि पुलाचे काम वेगाने पूर्ण होत आहे.',
    content: '<p>पालघर जिल्ह्यात भारताच्या पहिल्या बुलेट ट्रेन प्रकल्पाचे बांधकाम वेगाने सुरू आहे. नॅशनल हाय स्पीड रेल कॉर्पोरेशन लिमिटेडने माहिती दिली की जमीन संपादन ९८% पूर्ण झाले आहे.</p>',
    seo_title: 'पालघर बुलेट ट्रेन मराठी अपडेट | पालघर खबर',
    meta_description: 'पालघर जिल्ह्यातील बुलेट ट्रेन प्रकल्पाची ताजी बातमी.',
    status: 'PUBLISHED',
    translated_by: 'Gemini AI Engine',
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];

let memorySocialPosts: SocialPost[] = [
  {
    id: 'sp-1',
    article_id: 'art-101',
    platform: 'X',
    content: '🚄 Palghar Bullet Train Update: Land acquisition reaches 98% completion in Vapi-Virar section. Read the full factual report: https://palgharkhabar.com/news/bullet-train-palghar #PalgharNews #BulletTrain',
    status: 'PUBLISHED',
    published_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'sp-2',
    article_id: 'art-101',
    platform: 'TELEGRAM',
    content: '📢 Palghar Khabar News Alert\n\nPalghar Bullet Train Construction Accelerates: Land Acquisition Reaches 98%\n\nFull details: https://palgharkhabar.com/news/bullet-train-palghar',
    status: 'PENDING_APPROVAL',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
];

let memoryDistributionLogs: DistributionLog[] = [
  { id: 'dl-1', article_id: 'art-101', platform: 'X', action: 'PUBLISHED', status: 'SUCCESS', external_id: 'tweet-129031', created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
];

/**
 * Fetch Singleton Automation Settings
 */
export async function getAutomationSettings(): Promise<AutomationSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('automation_settings')
        .select('*')
        .eq('id', SINGLETON_AUTOMATION_SETTINGS_ID)
        .single();
      if (!error && data) {
        memoryAutomationSettings = { ...defaultAutomationSettings, ...data };
        return memoryAutomationSettings;
      }
    } catch {}
  }
  return memoryAutomationSettings;
}

/**
 * Update Singleton Automation Settings
 */
export async function updateAutomationSettings(updates: Partial<AutomationSettings>): Promise<AutomationSettings> {
  const updated = {
    ...memoryAutomationSettings,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  memoryAutomationSettings = updated;
  if (supabase) {
    try {
      await supabase.from('automation_settings').upsert({ ...updated, id: SINGLETON_AUTOMATION_SETTINGS_ID });
    } catch {}
  }
  return memoryAutomationSettings;
}

/**
 * Fetch Languages
 */
export async function getLanguages(): Promise<Language[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('languages').select('*').order('is_default', { ascending: false });
      if (!error && data && data.length > 0) {
        memoryLanguages = data as Language[];
        return memoryLanguages;
      }
    } catch {}
  }
  return memoryLanguages;
}

/**
 * Enable / Disable Language
 */
export async function updateLanguageStatus(id: string, is_enabled: boolean): Promise<Language[]> {
  memoryLanguages = memoryLanguages.map((l) => (l.id === id ? { ...l, is_enabled } : l));
  if (supabase) {
    try {
      await supabase.from('languages').update({ is_enabled }).eq('id', id);
    } catch {}
  }
  return memoryLanguages;
}

/**
 * Fetch Article Translations
 */
export async function getArticleTranslations(articleId?: string): Promise<ArticleTranslation[]> {
  if (articleId) {
    return memoryArticleTranslations.filter((t) => t.article_id === articleId);
  }
  return memoryArticleTranslations;
}

/**
 * Save Article Translation
 */
export async function saveArticleTranslation(translation: Partial<ArticleTranslation>): Promise<ArticleTranslation> {
  let saved: ArticleTranslation;
  const now = new Date().toISOString();

  if (translation.id) {
    const idx = memoryArticleTranslations.findIndex((t) => t.id === translation.id);
    if (idx !== -1) {
      saved = { ...memoryArticleTranslations[idx], ...translation, updated_at: now };
      memoryArticleTranslations[idx] = saved;
    } else {
      saved = { ...translation, id: translation.id, updated_at: now } as ArticleTranslation;
      memoryArticleTranslations.push(saved);
    }
  } else {
    saved = {
      id: `trans-${Date.now()}`,
      article_id: translation.article_id || '',
      language_id: translation.language_id || '',
      title: translation.title || '',
      slug: translation.slug || `trans_${Date.now()}`,
      excerpt: translation.excerpt || '',
      content: translation.content || '',
      seo_title: translation.seo_title || translation.title || '',
      meta_description: translation.meta_description || translation.excerpt || '',
      status: translation.status || 'DRAFT',
      translated_by: translation.translated_by || 'AI Engine',
      created_at: now,
      updated_at: now,
    };
    memoryArticleTranslations.push(saved);
  }

  if (supabase) {
    try {
      await supabase.from('article_translations').upsert(saved);
    } catch {}
  }
  return saved;
}

/**
 * Fetch Automation Rules
 */
export async function getAutomationRules(): Promise<AutomationRule[]> {
  return memoryAutomationRules;
}

export async function saveAutomationRule(rule: Partial<AutomationRule>): Promise<AutomationRule> {
  let saved: AutomationRule;
  const now = new Date().toISOString();
  if (rule.id) {
    const idx = memoryAutomationRules.findIndex((r) => r.id === rule.id);
    if (idx !== -1) {
      saved = { ...memoryAutomationRules[idx], ...rule, updated_at: now };
      memoryAutomationRules[idx] = saved;
    } else {
      saved = { ...rule, id: rule.id, updated_at: now } as AutomationRule;
      memoryAutomationRules.push(saved);
    }
  } else {
    saved = {
      id: `rule-${Date.now()}`,
      name: rule.name || 'New Rule',
      rule_type: rule.rule_type || 'PROCESSING',
      conditions: rule.conditions || [],
      actions: rule.actions || [],
      is_enabled: rule.is_enabled ?? true,
      priority: rule.priority || memoryAutomationRules.length + 1,
      created_at: now,
      updated_at: now,
    };
    memoryAutomationRules.push(saved);
  }
  return saved;
}

export async function getAutomationLogs(): Promise<AutomationLog[]> {
  return memoryAutomationLogs;
}

/**
 * Fetch Social Posts Queue
 */
export async function getSocialPosts(): Promise<SocialPost[]> {
  return memorySocialPosts;
}

export async function saveSocialPost(post: Partial<SocialPost>): Promise<SocialPost> {
  let saved: SocialPost;
  const now = new Date().toISOString();
  if (post.id) {
    const idx = memorySocialPosts.findIndex((sp) => sp.id === post.id);
    if (idx !== -1) {
      saved = { ...memorySocialPosts[idx], ...post, updated_at: now };
      memorySocialPosts[idx] = saved;
    } else {
      saved = { ...post, id: post.id, updated_at: now } as SocialPost;
      memorySocialPosts.push(saved);
    }
  } else {
    saved = {
      id: `sp-${Date.now()}`,
      article_id: post.article_id || '',
      platform: post.platform || 'X',
      content: post.content || '',
      status: post.status || 'DRAFT',
      created_at: now,
      updated_at: now,
    };
    memorySocialPosts.push(saved);
  }
  return saved;
}

export async function getDistributionLogs(): Promise<DistributionLog[]> {
  return memoryDistributionLogs;
}

/**
 * Section 9: Content Quality Gate Validation before Auto-Publishing
 */
export function validateContentQualityGate(article: Article): { passed: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (!article.title || article.title.trim().length < 10) {
    reasons.push('Title is missing or under 10 characters.');
  }

  if (!article.content || article.content.trim().length < 150) {
    reasons.push('Content body is missing or under 150 characters.');
  }

  if (!article.category_id && !article.category_slug) {
    reasons.push('Valid Category assignment is required.');
  }

  if (!article.author_name) {
    reasons.push('Valid Author assignment is required.');
  }

  if (!article.seo_title || !article.meta_description) {
    reasons.push('SEO metadata (title & description) must be populated.');
  }

  if (!article.source_attribution) {
    reasons.push('Source attribution is required for news integrity.');
  }

  return {
    passed: reasons.length === 0,
    reasons,
  };
}

/**
 * Section 21 & 23: Social Post Promotional Copy Generator
 */
export function generateSocialPostDraft(article: Article, platform: 'X' | 'FACEBOOK' | 'TELEGRAM' | 'WHATSAPP' | 'LINKEDIN'): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';
  const articleUrl = `${baseUrl}/news/${article.slug}`;

  if (platform === 'X') {
    const text = `📰 ${article.title}\n\nRead the full report: ${articleUrl} #PalgharNews #Maharashtra`;
    return text.slice(0, 280);
  }

  if (platform === 'TELEGRAM') {
    return `📢 Palghar Khabar News Alert\n\n${article.title}\n\n${article.excerpt}\n\n🔗 Read Full Story: ${articleUrl}`;
  }

  if (platform === 'WHATSAPP') {
    return `*${article.title}*\n\n${article.excerpt}\n\nRead on Palghar Khabar: ${articleUrl}`;
  }

  return `${article.title}\n\n${article.excerpt}\n\nRead more at: ${articleUrl}`;
}

/**
 * Section 35: Idempotency Check before Distribution
 */
export function canDistributeArticle(articleId: string, platform: string): boolean {
  const existing = memoryDistributionLogs.find(
    (dl) => dl.article_id === articleId && dl.platform.toUpperCase() === platform.toUpperCase() && dl.status === 'SUCCESS'
  );
  return !existing; // Returns true ONLY if not previously published to this platform
}
