"use client";

import { useState } from "react";
import type { SiteTheme } from "@/lib/site/catalog";

/** "Type your names" form: opens the chosen theme's live demo with the couple's and a guest family's names. */
export default function TryNames({ themes, compact = false }: { themes: SiteTheme[]; compact?: boolean }) {
  const [theme, setTheme] = useState(themes[0]?.id ?? "divine-love");
  return (
    <form className={`s-try ${compact ? "s-try-compact" : ""}`} method="get" action={`/demo/${theme}`}>
      <div className="s-try-fields">
        <label>
          <span>Groom</span>
          <input name="g" placeholder="Aarav" maxLength={20} autoComplete="off" required />
        </label>
        <label>
          <span>Bride</span>
          <input name="b" placeholder="Meera" maxLength={20} autoComplete="off" required />
        </label>
        {!compact && (
          <>
            <label>
              <span>Guest family</span>
              <input name="to" placeholder="Sharma Parivar" maxLength={40} autoComplete="off" />
            </label>
            <label>
              <span>Theme</span>
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                {themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <button type="submit" className="s-btn s-btn-rani">
        See it with our names
      </button>
    </form>
  );
}
