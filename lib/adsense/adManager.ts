import { AdSenseSettings, AdPlacement } from '../types';

export function shouldRenderAdSlot(
  placement: AdPlacement | null,
  settings: AdSenseSettings,
  isMobile: boolean = false
): boolean {
  // 1. Emergency Kill Switch check & AdSense enabled check
  if (!settings.global_ads_enabled || !settings.adsense_enabled) {
    return false;
  }

  // 2. Individual placement configuration check
  if (!placement || !placement.is_enabled || !placement.ad_slot_id) {
    return false;
  }

  // 3. Device check
  if (isMobile && !placement.show_on_mobile) {
    return false;
  }
  if (!isMobile && !placement.show_on_desktop) {
    return false;
  }

  return true;
}
