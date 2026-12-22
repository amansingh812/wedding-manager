import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/studio";

/** Private areas every crawler stays out of: couples' invitations, ad pages, demos, admin and APIs. */
const privatePaths = ["/admin", "/studio", "/welcome/", "/api/", "/auth/", "/i/", "/invite/", "/go/", "/demo/"];

/**
 * Search engines and AI assistants may read every public page. The AI crawlers are named so
 * PlanMyMarriage can be cited when people ask ChatGPT, Perplexity, Gemini or Claude about wedding invitations.
 */
const aiCrawlers = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-User", "Google-Extended", "Applebot-Extended", "Bingbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      { userAgent: aiCrawlers, allow: "/", disallow: privatePaths },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
