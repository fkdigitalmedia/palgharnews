export interface SystemEnvStatus {
  supabaseUrlValid: boolean;
  supabaseAnonKeyValid: boolean;
  serviceRoleKeyConfigured: boolean;
  siteUrlConfigured: boolean;
  isProductionReady: boolean;
  warnings: string[];
}

export function validateEnvironment(): SystemEnvStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';

  const warnings: string[] = [];

  const supabaseUrlValid = url.startsWith('https://') && !url.includes('mock.supabase.co');
  const supabaseAnonKeyValid = anonKey.length > 20 && !anonKey.includes('mock');
  const serviceRoleKeyConfigured = serviceKey.length > 20 && !serviceKey.includes('mock');
  const siteUrlConfigured = siteUrl.length > 0;

  if (!supabaseUrlValid) {
    warnings.push('NEXT_PUBLIC_SUPABASE_URL is unconfigured or using fallback mock URL.');
  }
  if (!supabaseAnonKeyValid) {
    warnings.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is using a placeholder key.');
  }
  if (!serviceRoleKeyConfigured) {
    warnings.push('SUPABASE_SERVICE_ROLE_KEY is unconfigured.');
  }

  return {
    supabaseUrlValid,
    supabaseAnonKeyValid,
    serviceRoleKeyConfigured,
    siteUrlConfigured,
    isProductionReady: supabaseUrlValid && supabaseAnonKeyValid,
    warnings,
  };
}
