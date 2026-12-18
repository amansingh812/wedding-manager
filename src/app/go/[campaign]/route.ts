import { landingResponse } from "@/lib/landing";

// Ad landing pages for Meta and TikTok campaigns. One page for now; the campaign name
// and utm_* parameters are read in the page's own script and passed into WhatsApp.
export function GET() {
  return landingResponse("go", { "X-Robots-Tag": "noindex, nofollow" });
}
