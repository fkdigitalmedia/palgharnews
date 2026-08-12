import { supabase } from './supabase';
import { AdSenseSettings, AdPlacement } from '../types';
import { logAuditAction } from './supabase';

export const SINGLETON_ADSENSE_SETTINGS_ID = '00000000-0000-0000-0000-000000000004';

/**
 * Validates Publisher ID format (e.g. pub-1234567890123456)
 */
export function validatePublisherId(pubId: string): boolean {
  if (!pubId) return true; // Empty string allowed during initial configuration
  const trimmed = pubId.trim();
  return /^pub-\d{16}$/.test(trimmed);
}

export const defaultAdSenseSettings: AdSenseSettings = {
  id: SINGLETON_ADSENSE_SETTINGS_ID,
  publisher_id: '',
  verification_code: '',
  adsense_enabled: false,
  global_ads_enabled: false, // Default OFF emergency kill switch
  auto_ads_enabled: false, // Default OFF
  status: 'NOT_CONFIGURED',
  max_article_ads: 3,
  max_homepage_ads: 3,
  max_category_ads: 2,
  consent_required: false,
  consent_mode: 'EEA_UK',
  privacy_region_configuration: '',
};

export const initialPlacements: AdPlacement[] = [
  { id: 'place-1', name: 'Header Placement', slug: 'HEADER', description: 'Top banner placement above navigation header', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 1 },
  { id: 'place-2', name: 'Homepage Top', slug: 'HOMEPAGE_TOP', description: 'Homepage banner placement directly below hero section', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 2 },
  { id: 'place-3', name: 'Homepage Middle', slug: 'HOMEPAGE_MIDDLE', description: 'Homepage interstitial banner between latest news grids', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 3 },
  { id: 'place-4', name: 'Homepage Bottom', slug: 'HOMEPAGE_BOTTOM', description: 'Homepage bottom banner placement above footer', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 4 },
  { id: 'place-5', name: 'Category Top', slug: 'CATEGORY_TOP', description: 'Category page header banner placement', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 5 },
  { id: 'place-6', name: 'Category Middle', slug: 'CATEGORY_MIDDLE', description: 'Category page mid-feed placement', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 6 },
  { id: 'place-7', name: 'Article Top', slug: 'ARTICLE_TOP', description: 'Article detail page placement below title and excerpt', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 7 },
  { id: 'place-8', name: 'Article Middle', slug: 'ARTICLE_MIDDLE', description: 'Article detail page placement inside content body', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 8 },
  { id: 'place-9', name: 'Article Bottom', slug: 'ARTICLE_BOTTOM', description: 'Article detail page placement at end of content body', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 9 },
  { id: 'place-10', name: 'Sidebar Sticky', slug: 'SIDEBAR', description: 'Desktop sidebar vertical ad placement', placement_type: 'DISPLAY', ad_slot_id: '', is_enabled: false, show_on_mobile: false, show_on_desktop: true, priority: 10 },
  { id: 'place-11', name: 'In-Feed Interstitial', slug: 'IN_FEED', description: 'Native ad card rendered inside article feed streams', placement_type: 'IN_FEED', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 11 },
  { id: 'place-12', name: 'Footer Banner', slug: 'FOOTER', description: 'Bottom site-wide banner placement above footer', placement_type: 'RESPONSIVE', ad_slot_id: '', is_enabled: false, show_on_mobile: true, show_on_desktop: true, priority: 12 },
];

let memoryAdSenseSettings: AdSenseSettings = { ...defaultAdSenseSettings };
let memoryAdPlacements: AdPlacement[] = [...initialPlacements];

/**
 * Fetch singleton AdSense Settings
 */
export async function getAdSenseSettings(): Promise<AdSenseSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('adsense_settings')
        .select('*')
        .eq('id', SINGLETON_ADSENSE_SETTINGS_ID)
        .single();

      if (!error && data) {
        memoryAdSenseSettings = { ...defaultAdSenseSettings, ...data };
        return memoryAdSenseSettings;
      }
    } catch {
      // Fallback
    }
  }
  return memoryAdSenseSettings;
}

/**
 * Update singleton AdSense Settings & trigger audit logging
 */
export async function updateAdSenseSettings(
  updates: Partial<AdSenseSettings>,
  userEmail = 'Admin'
): Promise<AdSenseSettings> {
  const current = memoryAdSenseSettings;

  // Derive status
  let newStatus = updates.status || current.status;
  const newPubId = updates.publisher_id !== undefined ? updates.publisher_id : current.publisher_id;
  const newAdsenseEnabled = updates.adsense_enabled !== undefined ? updates.adsense_enabled : current.adsense_enabled;

  if (!newPubId || newPubId.trim() === '') {
    newStatus = 'NOT_CONFIGURED';
  } else if (!newAdsenseEnabled) {
    newStatus = 'DISABLED';
  } else {
    newStatus = 'ENABLED';
  }

  const updatedSettings: AdSenseSettings = {
    ...current,
    ...updates,
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  memoryAdSenseSettings = updatedSettings;

  // Perform Audit Log triggers (Section 30 requirement)
  if (updates.adsense_enabled !== undefined && updates.adsense_enabled !== current.adsense_enabled) {
    const action = updates.adsense_enabled ? 'ADSENSE_ENABLED' : 'ADSENSE_DISABLED';
    await logAuditAction(action, 'AdSense', SINGLETON_ADSENSE_SETTINGS_ID, { user: userEmail });
  }

  if (updates.global_ads_enabled !== undefined && updates.global_ads_enabled !== current.global_ads_enabled) {
    const action = updates.global_ads_enabled ? 'GLOBAL_ADS_ENABLED' : 'GLOBAL_ADS_DISABLED';
    await logAuditAction(action, 'AdSense', SINGLETON_ADSENSE_SETTINGS_ID, { user: userEmail });
  }

  if (updates.auto_ads_enabled !== undefined && updates.auto_ads_enabled !== current.auto_ads_enabled) {
    const action = updates.auto_ads_enabled ? 'AUTO_ADS_ENABLED' : 'AUTO_ADS_DISABLED';
    await logAuditAction(action, 'AdSense', SINGLETON_ADSENSE_SETTINGS_ID, { user: userEmail });
  }

  if (updates.publisher_id !== undefined && updates.publisher_id !== current.publisher_id) {
    await logAuditAction('PUBLISHER_ID_CHANGED', 'AdSense', SINGLETON_ADSENSE_SETTINGS_ID, {
      user: userEmail,
      new_publisher_id: updates.publisher_id,
    });
  }

  if (supabase) {
    try {
      await supabase
        .from('adsense_settings')
        .upsert({ ...updatedSettings, id: SINGLETON_ADSENSE_SETTINGS_ID });
    } catch {
      // Memory fallback holds state
    }
  }

  return memoryAdSenseSettings;
}

/**
 * Fetch all Ad Placements
 */
export async function getAdPlacements(): Promise<AdPlacement[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('ad_placements')
        .select('*')
        .order('priority', { ascending: true });

      if (!error && data && data.length > 0) {
        memoryAdPlacements = data as AdPlacement[];
        return memoryAdPlacements;
      }
    } catch {
      // Fallback
    }
  }
  return memoryAdPlacements.sort((a, b) => a.priority - b.priority);
}

/**
 * Save / Update an Ad Placement
 */
export async function saveAdPlacement(
  placement: Partial<AdPlacement>,
  userEmail = 'Admin'
): Promise<AdPlacement> {
  let saved: AdPlacement;
  const now = new Date().toISOString();

  if (placement.id) {
    const idx = memoryAdPlacements.findIndex((p) => p.id === placement.id);
    if (idx !== -1) {
      const prev = memoryAdPlacements[idx];
      saved = { ...prev, ...placement, updated_at: now };
      memoryAdPlacements[idx] = saved;

      if (placement.is_enabled !== undefined && placement.is_enabled !== prev.is_enabled) {
        const action = placement.is_enabled ? 'PLACEMENT_ENABLED' : 'PLACEMENT_DISABLED';
        await logAuditAction(action, 'AdPlacement', saved.id, { slug: saved.slug, user: userEmail });
      } else {
        await logAuditAction('PLACEMENT_UPDATED', 'AdPlacement', saved.id, { slug: saved.slug, user: userEmail });
      }
    } else {
      saved = {
        id: placement.id,
        name: placement.name || 'New Placement',
        slug: placement.slug || `SLOT_${Date.now()}`,
        description: placement.description || '',
        placement_type: placement.placement_type || 'RESPONSIVE',
        ad_slot_id: placement.ad_slot_id || '',
        is_enabled: placement.is_enabled ?? false,
        show_on_mobile: placement.show_on_mobile ?? true,
        show_on_desktop: placement.show_on_desktop ?? true,
        priority: placement.priority || memoryAdPlacements.length + 1,
        created_at: now,
        updated_at: now,
      };
      memoryAdPlacements.push(saved);
      await logAuditAction('PLACEMENT_CREATED', 'AdPlacement', saved.id, { slug: saved.slug, user: userEmail });
    }
  } else {
    saved = {
      id: `place-${Date.now()}`,
      name: placement.name || 'New Placement',
      slug: placement.slug || `SLOT_${Date.now()}`,
      description: placement.description || '',
      placement_type: placement.placement_type || 'RESPONSIVE',
      ad_slot_id: placement.ad_slot_id || '',
      is_enabled: placement.is_enabled ?? false,
      show_on_mobile: placement.show_on_mobile ?? true,
      show_on_desktop: placement.show_on_desktop ?? true,
      priority: placement.priority || memoryAdPlacements.length + 1,
      created_at: now,
      updated_at: now,
    };
    memoryAdPlacements.push(saved);
    await logAuditAction('PLACEMENT_CREATED', 'AdPlacement', saved.id, { slug: saved.slug, user: userEmail });
  }

  if (supabase) {
    try {
      await supabase.from('ad_placements').upsert(saved);
    } catch {
      // Memory store holds state
    }
  }

  return saved;
}

/**
 * Delete an Ad Placement
 */
export async function deleteAdPlacement(id: string): Promise<boolean> {
  memoryAdPlacements = memoryAdPlacements.filter((p) => p.id !== id);
  if (supabase) {
    try {
      await supabase.from('ad_placements').delete().eq('id', id);
    } catch {
      // Fallback
    }
  }
  return true;
}
