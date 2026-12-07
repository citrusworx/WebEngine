/**
 * Keeps the canonical and og:url tags in sync with client-side routes.
 * Static HTML can only carry one canonical, so SPA sites call this whenever
 * the router updates the current path.
 */
export function updateSeo(path: string): void {
  const url = `${window.location.origin}${path === "/" ? "/" : path}`;
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute("href", url);
  }
  const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (ogUrl) {
    ogUrl.setAttribute("content", url);
  }
}
