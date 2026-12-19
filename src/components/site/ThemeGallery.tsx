"use client";

import { useState } from "react";
import { regions, styles, type Region, type SiteTheme, type Style } from "@/lib/site/catalog";
import ThemeCard from "./ThemeCard";

/** Theme grid with region and style filters. */
export default function ThemeGallery({ themes }: { themes: SiteTheme[] }) {
  const [region, setRegion] = useState<Region | null>(null);
  const [style, setStyle] = useState<Style | null>(null);
  const shown = themes.filter((t) => (!region || t.region === region) && (!style || t.style === style));
  const usedStyles = styles.filter((s) => themes.some((t) => t.style === s));
  return (
    <>
      <div className="s-filters" role="group" aria-label="Filter by region">
        <span>Region</span>
        <button type="button" className="s-chip" aria-pressed={!region} onClick={() => setRegion(null)}>
          All India
        </button>
        {regions.map((r) => (
          <button key={r} type="button" className="s-chip" aria-pressed={region === r} onClick={() => setRegion(region === r ? null : r)}>
            {r}
          </button>
        ))}
      </div>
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
        <p className="s-note">No theme matches both filters yet. Clear one, or ask us to paint one for you.</p>
      )}
    </>
  );
}
