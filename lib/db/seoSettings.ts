import { supabase } from './supabase';
import { SEOSettings } from '../types';

export const SINGLETON_SEO_SETTINGS_ID = '00000000-0000-0000-0000-000000000003';

export const defaultSEOSettings: SEOSettings = {
  id: SINGLETON_SEO_SETTINGS_ID,
  site_title: 'Palghar Khabar',
  site_description: 'Independent Digital News & AI Publishing Platform',
  default_meta_title: 'Palghar Khabar - Real-Time News & Analysis',
  default_meta_description: 'Stay informed with verified breaking news, regional updates, technology, and business coverage.',
  default_og_image: 'https://palgharkhabar.com/default-og.jpg',
  twitter_handle: '@palgharkhabar',
  organization_name: 'Palghar Khabar Digital Media',
  organization_logo: 'https://palgharkhabar.com/logo.png',
  canonical_base_url: 'https://palgharkhabar.com',
  robots_enabled: true,
  sitemap_enabled: true,
  rss_enabled: true,
  google_search_console_verification: '',
  bing_verification: '',
  title_template_homepage: '{site_name} | Real-Time News & Analysis',
  title_template_category: '{category_name} News | {site_name}',
  title_template_article: '{article_title} | {site_name}',
  title_template_author: '{author_name} | {site_name}',
  title_template_tag: '{tag_name} News | {site_name}',
  robots_txt_content: `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /internal/
Disallow: /private/

Sitemap: https://palgharkhabar.com/sitemap.xml`,
};

// In-Memory store fallback
let memorySEOSettings: SEOSettings = { ...defaultSEOSettings };

export async function getSEOSettings(): Promise<SEOSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('seo_settings')
        .select('*')
        .eq('id', SINGLETON_SEO_SETTINGS_ID)
        .single();

      if (!error && data) {
        memorySEOSettings = { ...defaultSEOSettings, ...data };
        return memorySEOSettings;
      }
    } catch {
      // Fall back to memory settings
    }
  }
  return memorySEOSettings;
}

export async function updateSEOSettings(
  updates: Partial<SEOSettings>
): Promise<SEOSettings> {
  const updatedSettings = {
    ...memorySEOSettings,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  memorySEOSettings = updatedSettings;

  if (supabase) {
    try {
      await supabase
        .from('seo_settings')
        .upsert({ ...updatedSettings, id: SINGLETON_SEO_SETTINGS_ID });
    } catch {
      // Memory fallback holds state
    }
  }

  return memorySEOSettings;
}
