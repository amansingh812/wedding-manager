import Link from "next/link";
import type { SiteTheme } from "@/lib/site/catalog";
import { themeHref } from "@/lib/site/catalog";

export default function ThemeCard({ theme, priority = false }: { theme: SiteTheme; priority?: boolean }) {
  return (
    <Link className="s-theme" href={themeHref(theme.id)} aria-label={`${theme.name} wedding invitation theme`}>
      <div
        className="s-theme-art"
        style={{ backgroundImage: `url(${theme.thumb})` }}
        role="img"
        aria-label={`${theme.name}: ${theme.tagline}`}
        data-priority={priority || undefined}
      />
      <div className="s-theme-body">
        <div className="s-theme-tags">
          <span className="s-tag">{theme.style}</span>
        </div>
        <h3>{theme.name}</h3>
        <p>{theme.tagline}</p>
        <p className="s-theme-open">Opens: {theme.opening}</p>
        <span className="s-theme-cta">See this theme →</span>
      </div>
    </Link>
  );
}
