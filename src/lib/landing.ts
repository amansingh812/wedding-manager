import { landingPages } from "@/landing/pages.generated";
import { studio } from "@/config/studio";
import { organization, website } from "@/lib/seo/jsonld";

/**
 * Serves one of the static landing pages (src/landing/*.html) as an HTML response.
 * __SITE_URL__ becomes the site's address and __JSON_LD__ its structured data (Organization, WebSite).
 */
export function landingResponse(name: string, extraHeaders: Record<string, string> = {}): Response {
  const raw = landingPages[name];
  if (!raw) return new Response("Not found", { status: 404 });
  const jsonLd = JSON.stringify([organization(), website()]).replace(/</g, "\\u003c");
  const html = raw.replaceAll("__SITE_URL__", studio.url).replaceAll("__JSON_LD__", jsonLd);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      ...extraHeaders,
    },
  });
}
