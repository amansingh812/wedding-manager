/**
 * Guides: articles that answer what couples search for. Each opens with a direct answer (what AI
 * assistants quote), then the detail. Content is plain data so pages, the sitemap and llms.txt share it.
 */
export type Block =
  | { p: string }
  | { list: string[] }
  | { wording: { deva: string; roman: string; meaning: string }[] }
  | { sample: string[] };

export interface Guide {
  slug: string;
  title: string;
  description: string;
  published: string;
  /** One or two sentences that answer the question directly. */
  answer: string;
  sections: { h: string; blocks: Block[] }[];
}

export const guides: Guide[] = [
  {
    slug: "wedding-invitation-wording-in-hindi",
    title: "Wedding invitation wording in Hindi: lines families use",
    description:
      "Traditional Hindi lines for wedding invitations, with meanings: the Ganesh invocation, the invitation line, honorifics for the couple and how hosts sign off.",
    published: "2026-12-19",
    answer:
      "A Hindi wedding invitation usually opens with ॥ श्री गणेशाय नमः ॥, announces the शुभ विवाह (auspicious wedding), invites guests with सपरिवार सादर आमंत्रित (cordially invited with your family), and is signed by the hosts as दर्शनाभिलाषी or स्वागतोत्सुक (eager to see and welcome you).",
    sections: [
      {
        h: "The opening: a blessing first",
        blocks: [
          { p: "Most Hindu invitations open by invoking Lord Ganesh, the remover of obstacles, before anything else." },
          {
            wording: [
              { deva: "॥ श्री गणेशाय नमः ॥", roman: "Shri Ganeshaya Namah", meaning: "Salutations to Lord Ganesh" },
              { deva: "॥ शुभ विवाह ॥", roman: "Shubh Vivah", meaning: "Auspicious wedding" },
              { deva: "मंगल परिणय", roman: "Mangal Parinay", meaning: "Auspicious union; a more formal way to say wedding" },
            ],
          },
        ],
      },
      {
        h: "The invitation line",
        blocks: [
          { p: "This is the sentence that actually invites the guest. These are the most common forms, from warm to formal." },
          {
            wording: [
              { deva: "सादर आमंत्रण", roman: "Saadar Aamantran", meaning: "A respectful invitation" },
              { deva: "आपको सपरिवार सादर आमंत्रित करते हैं", roman: "Aapko saparivaar saadar aamantrit karte hain", meaning: "We cordially invite you and your family" },
              { deva: "आपकी गरिमामयी उपस्थिति प्रार्थनीय है", roman: "Aapki garimamayi upasthiti praarthaniya hai", meaning: "Your gracious presence is requested" },
            ],
          },
        ],
      },
      {
        h: "Honorifics for the couple",
        blocks: [
          { p: "Traditional cards put a short honorific before each name. Families differ, so follow what your elders use." },
          {
            wording: [
              { deva: "चि.", roman: "Chi. (Chiranjeev)", meaning: "Before the groom's name: may he live long" },
              { deva: "सौ. कां. / आयु.", roman: "Sau. Kaan. (Saubhagyakankshini) / Ayu. (Ayushmati)", meaning: "Before the bride's name: wishing her good fortune and long life" },
            ],
          },
        ],
      },
      {
        h: "How hosts sign off",
        blocks: [
          { p: "Below the details, the families who are hosting sign off, often listing grandparents, parents and siblings." },
          {
            wording: [
              { deva: "निवेदक", roman: "Nivedak", meaning: "Those who request (the hosts)" },
              { deva: "दर्शनाभिलाषी", roman: "Darshanabhilashi", meaning: "Eager to see you" },
              { deva: "स्वागतोत्सुक", roman: "Swagatotsuk", meaning: "Eager to welcome you" },
            ],
          },
        ],
      },
      {
        h: "A complete sample",
        blocks: [
          {
            sample: [
              "॥ श्री गणेशाय नमः ॥",
              "॥ शुभ विवाह ॥",
              "श्रीमती सुनीता एवं श्री विक्रम मेहता",
              "अपनी सुपुत्री आयु. मीरा",
              "का शुभ विवाह",
              "चि. आरव (सुपुत्र श्रीमती कविता एवं श्री राजेश अग्रवाल)",
              "के साथ शनिवार, 27 फरवरी 2027 को होना निश्चित हुआ है।",
              "आपको सपरिवार सादर आमंत्रित करते हैं।",
              "दर्शनाभिलाषी: मेहता परिवार",
            ],
          },
          { p: "Every PlanMyMarriage invitation can carry wording like this in Hindi, in English, or both. Send us your family's wording on WhatsApp and we set it for you." },
        ],
      },
    ],
  },
  {
    slug: "how-to-send-wedding-invitations-on-whatsapp",
    title: "How to send wedding invitations on WhatsApp",
    description:
      "Send wedding invitations on WhatsApp that feel personal: a named link per family, what to write, when to send, and how to follow up.",
    published: "2026-12-19",
    answer:
      "Send each family their own link with their name on it, in a personal message rather than a group forward. Call or message the elders first, send the invitation four to six weeks before the wedding, and remind families who haven't opened it about a week before.",
    sections: [
      {
        h: "1. One family, one message",
        blocks: [
          {
            p: "A card forwarded into a big group feels like a broadcast. A message to one family, with an invitation that opens with their name, feels like you thought of them. With PlanMyMarriage each family gets its own link, so you send each message separately, or by WhatsApp broadcast list so it still arrives as a private chat.",
          },
        ],
      },
      {
        h: "2. What to write with the link",
        blocks: [
          { p: "Keep it short and warm, and say who it is from. For example:" },
          {
            sample: [
              "Namaste Sharma ji 🙏",
              "With the blessings of our elders, Aarav and Meera are getting married on 27 February 2027 in Udaipur.",
              "Here is your family's invitation: [link]",
              "We would be honoured to have you with us. – Agarwal Parivar",
            ],
          },
        ],
      },
      {
        h: "3. When to send it",
        blocks: [
          {
            list: [
              "Elders and close family: call or visit first, then send the link so they have the details.",
              "Most guests: four to six weeks before the wedding.",
              "Guests who must travel or book leave: two to three months ahead, or send a save-the-date first.",
              "A reminder: about a week before, with the venue and timings.",
            ],
          },
        ],
      },
      {
        h: "4. Follow up without guessing",
        blocks: [
          {
            p: "Your PlanMyMarriage dashboard shows which families opened their invitation. A few days after sending, resend to those who haven't opened it with one tap, or give them a call. If a time or venue changes, update the invitation once and every family's link shows the new details.",
          },
        ],
      },
      {
        h: "5. Make it easy for guests",
        blocks: [
          {
            list: [
              "No app: guests tap the link and it opens in their phone's browser.",
              "Each ceremony has a Google Maps button and an add-to-calendar button.",
              "Families invited only to some ceremonies see only those ceremonies.",
            ],
          },
        ],
      },
    ],
  },
];

export const findGuide = (slug: string) => guides.find((g) => g.slug === slug);
