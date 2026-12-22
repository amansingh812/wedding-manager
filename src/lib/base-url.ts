import "server-only";
import { headers } from "next/headers";

/** This site's address, for links people copy or receive. SITE_URL in production; the current host in local development. */
export async function baseUrl(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;
}
