import { landingResponse } from "@/lib/landing";

// PlanMyMarriage landing page (static HTML from src/landing/index.html).
export const dynamic = "force-static";

export function GET() {
  return landingResponse("index");
}
