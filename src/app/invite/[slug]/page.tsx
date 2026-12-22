import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/data/store";
import { isPreviewBot, isRsvpLocked, seenCookie } from "@/lib/rsvp";
import { formatAdLong } from "@/lib/format";
import { allow, clientIp } from "@/lib/ratelimit";
import InviteExperience from "@/components/invite/InviteExperience";
import InviteClosed from "@/components/invite/InviteClosed";
import PremiumInvite from "@/components/premium/PremiumInvite";
import { contentFromWedding, themeOf } from "@/lib/premium/from-wedding";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const view = await getStore().getInvite(slug);
  if (!view) return { title: "Invitation" };
  const { wedding, household } = view;
  if (wedding.state !== "open") return { title: "Invitation", robots: { index: false, follow: false } };
  const title = `Special invitation for ${household.displayName}`;
  const description = [wedding.title, wedding.mainDateBs, formatAdLong(wedding.mainDate)].filter(Boolean).join(" · ");
  const image = wedding.design === "theme" ? themeOf(wedding).art.hero : "/images/og.jpg";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [wedding.design === "theme" ? { url: image, alt: "Wedding invitation" } : { url: image, width: 1200, height: 630, alt: "Wedding invitation" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function InvitePage({ params }: Props) {
  const { slug } = await params;
  const store = getStore();
  const h = await headers();
  const view = await store.getInvite(slug);
  if (!view) notFound();
  if (view.wedding.state !== "open") return <InviteClosed state={view.wedding.state} title={view.wedding.title} />;
  // over the limit: still show the invite, just don't count the open
  if (!isPreviewBot(h.get("user-agent")) && (await allow("INVITE_LIMITER", clientIp(h)))) {
    await store.markOpened(slug);
  }

  if (view.wedding.design === "theme") {
    return <PremiumInvite theme={themeOf(view.wedding)} content={contentFromWedding(view.wedding, view.ceremonies)} guest={view.household.displayName} />;
  }

  const seenBefore = (await cookies()).has(seenCookie(slug));

  return <InviteExperience initialView={view} locked={isRsvpLocked(view.wedding.rsvpDeadline)} seenBefore={seenBefore} />;
}
