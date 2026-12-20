import { absoluteUrl } from "@/config/studio";
import { JsonLd } from "@/lib/seo/jsonld";

export const walkthrough = {
  src: "/video/walkthrough.mp4",
  poster: "/video/walkthrough.webp",
  title: "How a PlanMyMarriage invitation opens",
  description:
    "A 30-second walkthrough of the Divine Love invitation on a phone: the family's named envelope, the wax seal, painted doors, Ganesh's blessing, the couple's names in gold, ceremonies and venue.",
  seconds: 30,
};

/** The 30-second walkthrough in a phone frame, with VideoObject structured data for search. */
export default function WalkthroughVideo({ caption = "30 seconds · sound off" }: { caption?: string }) {
  return (
    <figure className="s-video">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: walkthrough.title,
          description: walkthrough.description,
          thumbnailUrl: absoluteUrl(walkthrough.poster),
          contentUrl: absoluteUrl(walkthrough.src),
          uploadDate: "2026-12-20",
          duration: `PT${walkthrough.seconds}S`,
        }}
      />
      <div className="s-video-frame">
        <video src={walkthrough.src} poster={walkthrough.poster} controls muted playsInline preload="none" width={540} height={960}>
          {walkthrough.description}
        </video>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
