import { landingPages } from "@/landing/pages.generated";

/** Serves one of the static landing pages (src/landing/*.html) as an HTML response. */
export function landingResponse(name: string, extraHeaders: Record<string, string> = {}): Response {
  const html = landingPages[name];
  if (!html) return new Response("Not found", { status: 404 });
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      ...extraHeaders,
    },
  });
}
