"use client";

import { useState } from "react";
import { styles, type SiteTheme, type Style } from "@/lib/site/catalog";
import ThemeCard from "./ThemeCard";

/** Theme grid with a style filter. Themes are grouped by look, not by region or religion. */
export default function ThemeGallery({ themes }: { themes: SiteTheme[] }) {
  const [style, setStyle] = useState<Style | null>(null);
  const shown = themes.filter((t) => !style || t.style === style);
  const usedStyles = styles.filter((s) => themes.some((t) => t.style === s));
  return (
    <>
      <div className="s-filters" role="group" aria-label="Filter by style">
        <span>Style</span>
        <button type="button" className="s-chip" aria-pressed={!style} onClick={() => setStyle(null)}>
          All styles
        </button>
        {usedStyles.map((s) => (
          <button key={s} type="button" className="s-chip" aria-pressed={style === s} onClick={() => setStyle(style === s ? null : s)}>
            {s}
          </button>
        ))}
      </div>
      {shown.length ? (
        <div className="s-grid s-grid-themes">
          {shown.map((t) => (
            <ThemeCard key={t.id} theme={t} />
          ))}
        </div>
      ) : (
        <p className="s-note">No theme in this style yet. Ask us to paint one for you.</p>
      )}
    </>
  );
}
