import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/studio";
import { siteThemes } from "@/lib/site/catalog";
import { guides } from "@/lib/site/guides";

/** Every public page. Couples' invitations, ad pages, demos and admin are left out on purpose. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/themes", 0.9, "weekly"),
    ...siteThemes.map((t) => page(`/themes/${t.id}`, 0.8)),
    page("/demos", 0.8),
    page("/how-it-works", 0.7),
    page("/features", 0.7),
    page("/faq", 0.7),
    page("/guides", 0.6, "weekly"),
    ...guides.map((g) => page(`/guides/${g.slug}`, 0.6)),
    page("/real-weddings", 0.5),
    page("/for-planners", 0.6),
    page("/contact", 0.5),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/refunds", 0.2, "yearly"),
  ];
}
