/**
 * PlanMyMarriage business details used across the public site.
 * The WhatsApp number comes from NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code, e.g. 919812345678).
 * Until it is set, every WhatsApp button goes to the contact page instead.
 */
export const studio = {
  name: "PlanMyMarriage",
  tagline: "Animated wedding invitations for Indian families",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || null,
  instagram: "planmymarriage",
  country: "India",
  /** Hours from receiving details to a finished invitation. */
  turnaroundHours: 48,
  /** Months an invitation stays online after the wedding. */
  liveMonthsAfter: 3,
};

/** A WhatsApp chat link with a ready message, or the contact page while no number is set. */
export function whatsappHref(message = "Hi PlanMyMarriage, I'd like to know more about your wedding invitations."): string {
  if (!studio.whatsapp) return "/contact";
  return `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const absoluteUrl = (path: string) => `${studio.url}${path.startsWith("/") ? path : `/${path}`}`;
