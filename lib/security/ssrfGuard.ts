import ipaddr from 'ipaddr.js';

export interface SSRFValidationResult {
  allowed: boolean;
  reason?: string;
  url?: URL;
}

const FORBIDDEN_RANGES = [
  'unspecified',
  'loopback',
  'private',
  'linkLocal',
  'broadcast',
  'carrierGradeNat',
];

export function validateUrlForSSRF(urlString: string): SSRFValidationResult {
  try {
    if (!urlString || typeof urlString !== 'string') {
      return { allowed: false, reason: 'URL must be a non-empty string.' };
    }

    const trimmed = urlString.trim();
    const parsed = new URL(trimmed);

    // 1. Protocol validation: Allow http and https only
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { allowed: false, reason: `Forbidden protocol "${parsed.protocol}". Only HTTP and HTTPS are permitted.` };
    }

    const hostname = parsed.hostname.toLowerCase();

    // 2. Block localhost, internal hostnames, and cloud metadata endpoints
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '169.254.169.254' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal') ||
      hostname.endsWith('.lan') ||
      hostname.endsWith('.home') ||
      hostname.endsWith('.corp')
    ) {
      return { allowed: false, reason: `Access to internal host "${hostname}" is forbidden.` };
    }

    // 3. IP address literal validation
    if (ipaddr.isValid(hostname)) {
      const addr = ipaddr.parse(hostname);
      const range = addr.range();
      if (FORBIDDEN_RANGES.includes(range)) {
        return { allowed: false, reason: `IP address "${hostname}" falls in private/forbidden range (${range}).` };
      }
    }

    return { allowed: true, url: parsed };
  } catch (err: any) {
    return { allowed: false, reason: `Invalid URL format: ${err.message}` };
  }
}

export async function fetchWithSSRFProtection(
  urlString: string,
  options: { timeoutMs?: number; maxSizeBytes?: number; maxRedirects?: number } = {}
): Promise<Response> {
  const validation = validateUrlForSSRF(urlString);
  if (!validation.allowed || !validation.url) {
    throw new Error(`SSRF Guard Blocked Request: ${validation.reason}`);
  }

  const timeout = options.timeoutMs || 10000; // 10s default
  const maxBytes = options.maxSizeBytes || 5 * 1024 * 1024; // 5MB limit
  const maxRedirects = options.maxRedirects !== undefined ? options.maxRedirects : 3;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(validation.url.toString(), {
      signal: controller.signal,
      redirect: 'manual', // Handle redirects manually for strict SSRF re-validation!
      headers: {
        'User-Agent': 'PalgharKhabarNewsBot/2.0 (+https://palgharkhabar.com/bot)',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json',
      },
    });

    clearTimeout(timeoutId);

    // Handle Redirects with re-validation against SSRF rules
    if (response.status >= 300 && response.status < 400) {
      if (maxRedirects <= 0) {
        throw new Error('Maximum redirect limit reached.');
      }

      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Redirect HTTP status received without Location header.');
      }

      const redirectTarget = new URL(location, validation.url).toString();
      return fetchWithSSRFProtection(redirectTarget, {
        timeoutMs: timeout,
        maxSizeBytes: maxBytes,
        maxRedirects: maxRedirects - 1,
      });
    }

    // Check payload size if Content-Length header is present
    const contentLength = response.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > maxBytes) {
      throw new Error(`Response payload size (${contentLength} bytes) exceeds maximum limit of ${maxBytes} bytes.`);
    }

    return response;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error(`Feed fetch request timed out after ${timeout}ms.`);
    }
    throw err;
  }
}
