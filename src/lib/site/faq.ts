import { studio } from "@/config/studio";

/** Questions families ask, each with a short direct answer first. Used by the FAQ page, the home page and FAQ structured data. */
export interface Faq {
  q: string;
  a: string;
  /** Shown on the home page's short FAQ. */
  home?: boolean;
  group: "Basics" | "Your invitation" | "Guests" | "Ordering";
}

export const faqs: Faq[] = [
  {
    group: "Basics",
    home: true,
    q: "What is a digital wedding invitation?",
    a: "It is a wedding invitation your guests open as a link on their phone. Ours open like a gift: an envelope with the family's name, painted doors, Ganesh's blessing, then your names, ceremonies, venue and a countdown.",
  },
  {
    group: "Guests",
    home: true,
    q: "Do guests need to download an app?",
    a: "No. Guests tap the link in WhatsApp and the invitation opens in their phone's browser. It works on any smartphone, including older Android phones.",
  },
  {
    group: "Ordering",
    home: true,
    q: "How long does it take?",
    a: `Most invitations are ready within ${studio.turnaroundHours} hours of receiving your details. You send names, dates, venues and your guest list on WhatsApp; we make everything.`,
  },
  {
    group: "Ordering",
    home: true,
    q: "How much does it cost?",
    a: "Every invitation is quoted on WhatsApp, based on your guest list and the touches you ask for. Message us and we reply within the hour.",
  },
  {
    group: "Your invitation",
    q: "Can each family get their own invitation?",
    a: "Yes. Every family gets its own link with their name on the opening envelope, for example \"A special invitation for Sharma Parivar\".",
  },
  {
    group: "Your invitation",
    q: "Can the invitation include Hindi?",
    a: "Yes. Invitations can mix English and Hindi, such as ॥ शुभ विवाह ॥ and ॥ श्री गणेशाय नमः ॥, or carry your wording fully in Hindi.",
  },
  {
    group: "Your invitation",
    q: "Which ceremonies can we add?",
    a: "As many as you have: Haldi, Mehendi, Sangeet, the wedding, the reception and any other. Each gets its own card with date, time, venue, dress code and an add-to-calendar button.",
  },
  {
    group: "Your invitation",
    q: "Can we change details after sending?",
    a: "Yes. If a time or venue changes, we update the invitation and every family's link shows the new details. Nobody needs a new link.",
  },
  {
    group: "Your invitation",
    q: "Can we add our own photos?",
    a: "Yes. Send photos on WhatsApp and we place them in the invitation, along with any family stories or special wording you want.",
  },
  {
    group: "Guests",
    q: "Can we see who opened the invitation?",
    a: "Yes. Your dashboard shows which families opened their invitation and which have not, so you can resend with one tap on WhatsApp.",
  },
  {
    group: "Guests",
    q: "Can different families be invited to different ceremonies?",
    a: "Yes. You can invite some families to every ceremony and others only to the wedding or the reception. Each family sees only the ceremonies they are invited to.",
  },
  {
    group: "Guests",
    q: "Is our invitation private?",
    a: "Yes. Invitations are not listed on Google. Only people who have a link can open it.",
  },
  {
    group: "Basics",
    q: "How long does the invitation stay online?",
    a: `Until ${studio.liveMonthsAfter} months after your wedding, so families can look back at it.`,
  },
  {
    group: "Basics",
    q: "Is there a budget tracker?",
    a: "Yes. Every invitation comes with a wedding budget tracker in your dashboard: set a budget, add expenses as they happen, and see what is paid and what is due by category.",
  },
  {
    group: "Ordering",
    q: "How do we pay?",
    a: "By UPI. We share the payment details on WhatsApp.",
  },
  {
    group: "Ordering",
    q: "What if we are not happy with it?",
    a: "We revise it with you until it feels right, and offer a full refund if it still is not what you wanted. Ask us on WhatsApp for the details.",
  },
];

export const homeFaqs = faqs.filter((f) => f.home);
