import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PremiumInvite from "@/components/premium/PremiumInvite";
import { premiumThemeIds, premiumThemes } from "@/lib/premium/themes";
import { cleanGuestName, sampleInvitation } from "@/lib/premium/content";

type Props = {
  params: Promise<{ theme: string }>;
  searchParams: Promise<{ to?: string; g?: string; b?: string; embed?: string }>;
};

export function generateStaticParams() {
  return premiumThemeIds.map((theme) => ({ theme }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme: id } = await params;
  const theme = premiumThemes[id];
  if (!theme) return { title: "Invitation" };
  const title = `${theme.name} · animated wedding invitation sample`;
  const description = `Open a live sample of the ${theme.name} invitation by PlanMyMarriage: envelope with your guest's name, opening doors, ceremony cards and venue.`;
  return {
    title,
    description,
    alternates: { canonical: `/demo/${theme.id}` },
    openGraph: { title, description, type: "website", images: [{ url: theme.art.doors }] },
  };
}

/** A live sample of one theme. ?to= sets the guest name on the envelope; ?g= and ?b= try other couple names. */
export default async function DemoPage({ params, searchParams }: Props) {
  const { theme: id } = await params;
  const theme = premiumThemes[id];
  if (!theme) notFound();
  const q = await searchParams;
  const groom = cleanGuestName(q.g, sampleInvitation.groom).slice(0, 20);
  const bride = cleanGuestName(q.b, sampleInvitation.bride).slice(0, 20);
  const content = {
    ...sampleInvitation,
    groom,
    bride,
    monogram: `${groom[0]} ${bride[0]}`.toUpperCase(),
  };
  const guest = cleanGuestName(q.to, sampleInvitation.defaultGuest);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const ctaHref = wa
    ? `https://wa.me/${wa.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi PlanMyMarriage, I'd like the ${theme.name} invitation.`)}`
    : "/#cta";
  // ?embed=1: shown inside the phone frame on the home page, so no demo bar.
  const embed = q.embed === "1";
  return (
    <PremiumInvite
      key={`${theme.id}-${groom}-${bride}-${guest}`}
      theme={theme}
      content={content}
      guest={guest}
      demo={embed ? undefined : { ctaHref }}
      embedded={embed}
    />
  );
}
