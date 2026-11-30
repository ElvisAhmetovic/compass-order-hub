// Public marketing/legal routes keep the public site look; everything else is the team/client workspace.
const PUBLIC_EXACT = new Set([
  '/', '/webdesign', '/google-seo', '/digital-marketing', '/app-entwicklung', '/kontakt',
  '/ueber-uns', '/impressum', '/datenschutz', '/terms', '/payment/thank-you', '/offers-unsubscribed',
]);
const PUBLIC_PREFIXES = ['/confirm-offer/'];

export function isPublicSitePath(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PUBLIC_EXACT.has(p) || PUBLIC_PREFIXES.some((x) => p.startsWith(x));
}
