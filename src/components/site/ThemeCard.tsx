import Link from "next/link";
import type { SiteTheme } from "@/lib/site/catalog";
import { demoHref } from "@/lib/site/catalog";

export default function ThemeCard({ theme, priority = false }: { theme: SiteTheme; priority?: boolean }) {
  return (
    <Link className="s-theme" href={demoHref(theme.id)} aria-label={`Open the ${theme.name} demo invitation`}>
      <div
        className="s-theme-art"
        style={{ backgroundImage: `url(${theme.art})` }}
        role="img"
        aria-label={`${theme.name}: ${theme.tagline}`}
        data-priority={priority || undefined}
      />
      <div className="s-theme-body">
        <div className="s-theme-tags">
          <span className="s-tag">{theme.region}</span>
          <span className="s-tag">{theme.style}</span>
        </div>
        <h3>{theme.name}</h3>
        <p>{theme.tagline}</p>
        <span className="s-theme-cta">Open live demo →</span>
      </div>
    </Link>
  );
}
