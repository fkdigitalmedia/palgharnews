export interface SiteSettingsRecord {
  id: string;
  site_name: string;
  site_description: string;
  logo_url?: string;
  favicon_url?: string;
  default_language: string;
  default_timezone: string;
  maintenance_mode: boolean;
  maintenance_message?: string;
  created_at?: string;
  updated_at?: string;
}

const SINGLETON_SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

// Singleton in-memory state
let memorySettings: SiteSettingsRecord = {
  id: SINGLETON_SETTINGS_ID,
  site_name: 'Palghar Khabar',
  site_description: 'Independent Digital News & AI Publishing Platform',
  logo_url: '/logo.png',
  favicon_url: '/favicon.ico',
  default_language: 'en',
  default_timezone: 'Asia/Kolkata',
  maintenance_mode: false,
  maintenance_message: 'System undergoing scheduled maintenance. Please check back shortly.',
};

export async function getSingletonSiteSettings(): Promise<SiteSettingsRecord> {
  return memorySettings;
}

export async function updateSingletonSiteSettings(
  updated: Partial<SiteSettingsRecord>
): Promise<SiteSettingsRecord> {
  memorySettings = {
    ...memorySettings,
    ...updated,
    updated_at: new Date().toISOString(),
  };

  return memorySettings;
}
