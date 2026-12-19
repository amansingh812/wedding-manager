"use client";

import { useState } from "react";
import type { SiteTheme } from "@/lib/site/catalog";
import { WhatsAppIcon } from "./icons";

/**
 * "Type your names": opens the chosen theme's live demo with the couple's and a guest family's names.
 * The full version can also send that personalised demo link to any WhatsApp chat (no business number needed).
 */
export default function TryNames({
  themes,
  compact = false,
  initialTheme,
}: {
  themes: SiteTheme[];
  compact?: boolean;
  initialTheme?: string;
}) {
  const [theme, setTheme] = useState(initialTheme ?? themes[0]?.id ?? "divine-love");
  const [g, setG] = useState("");
  const [b, setB] = useState("");
  const [to, setTo] = useState("");

  const share = () => {
    const q = new URLSearchParams();
    if (g.trim()) q.set("g", g.trim());
    if (b.trim()) q.set("b", b.trim());
    if (to.trim()) q.set("to", to.trim());
    const link = `${window.location.origin}/demo/${theme}${q.size ? `?${q}` : ""}`;
    const names = g.trim() && b.trim() ? `${g.trim()} & ${b.trim()}` : "our";
    const text = `Look at this wedding invitation for ${names} wedding 💌 ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <form className={`s-try ${compact ? "s-try-compact" : ""}`} method="get" action={`/demo/${theme}`}>
      <div className="s-try-fields">
        <label>
          <span>Groom</span>
          <input name="g" placeholder="Aarav" maxLength={20} autoComplete="off" required value={g} onChange={(e) => setG(e.target.value)} />
        </label>
        <label>
          <span>Bride</span>
          <input name="b" placeholder="Meera" maxLength={20} autoComplete="off" required value={b} onChange={(e) => setB(e.target.value)} />
        </label>
        {!compact && (
          <>
            <label>
              <span>Guest family</span>
              <input name="to" placeholder="Sharma Parivar" maxLength={40} autoComplete="off" value={to} onChange={(e) => setTo(e.target.value)} />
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
      <div className="s-try-actions">
        <button type="submit" className="s-btn s-btn-rani">
          See it with our names
        </button>
        {!compact && (
          <button type="button" className="s-btn s-btn-ghost s-try-share" onClick={share}>
            <WhatsAppIcon />
            Send it to family on WhatsApp
          </button>
        )}
      </div>
    </form>
  );
}
