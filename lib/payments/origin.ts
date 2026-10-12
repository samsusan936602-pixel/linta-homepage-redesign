/** Explicit storefront hosts; never trust a forwarded Origin or arbitrary subdomain. */
export function allowedCheckoutOrigin(origin: string | null, host: string | null, canonical = 'https://anhzorvena.com') {
  if (!origin || !host) return false;
  const allowed = [canonical, 'https://scan.anhzorvena.com'];
  try {
    const parsed = new URL(origin);
    return allowed.includes(origin) && parsed.protocol === 'https:' && parsed.host === host;
  } catch { return false; }
}
