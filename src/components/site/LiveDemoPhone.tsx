/** A phone frame playing a theme's real invitation (the /demo page in embed mode). */
export default function LiveDemoPhone({ themeId, themeName, caption = "Live demo · tap the seal" }: { themeId: string; themeName: string; caption?: string }) {
  return (
    <div className="s-hero-phone">
      <div className="s-phone" aria-label={`Live demo of the ${themeName} invitation`}>
        <iframe src={`/demo/${themeId}?embed=1`} title={`Live demo: ${themeName} invitation`} loading="lazy" width={375} height={780} />
      </div>
      {caption && <p className="s-phone-cap">{caption}</p>}
    </div>
  );
}
