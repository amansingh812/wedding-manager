"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { allow, clientIp } from "@/lib/ratelimit";
import { authConfigured, createAuthClient, createServiceClient, getStudio, WEDDING_COOKIE, weddingCookieOptions } from "@/lib/supabase/server";
import type { FormState } from "@/app/admin/actions";

/** Signs the couple in from their private link. Runs only when they press the button, never when WhatsApp previews the link. */
export async function acceptSetupLink(token: string): Promise<FormState> {
  if (!authConfigured() || !/^[A-Za-z0-9_-]{32}$/.test(token)) return { error: "This link isn't complete. Please open it again from WhatsApp." };
  if (!(await allow("RSVP_LIMITER", `welcome:${clientIp(await headers())}`))) return { error: "Too many tries. Please wait a minute." };
  // don't swap the studio's own login for the couple's when checking a link
  if (await getStudio()) return { error: "You're signed in as the studio here. Open this link in a private window, or use “Open their dashboard” in the studio." };
  const service = createServiceClient();
  const { data, error } = await service.rpc("use_setup_link", { p_hash: createHash("sha256").update(token).digest("hex") });
  if (error) { console.error("use_setup_link", error.message); return { error: "Something went wrong. Please try again." }; }
  const row = (data as { wedding_id: string; email: string }[] | null)?.[0];
  if (!row) return { error: "This link has expired. Please ask us for a new one on WhatsApp." };

  // a one-time code for exactly this person, used straight away on the server
  const { data: made, error: e2 } = await service.auth.admin.generateLink({ type: "magiclink", email: row.email });
  if (e2 || !made.properties) { console.error("generateLink", e2?.message); return { error: "Something went wrong. Please try again." }; }
  const sb = await createAuthClient();
  await sb.auth.signOut({ scope: "local" });
  const { error: e3 } = await sb.auth.verifyOtp({ type: made.properties.verification_type as "magiclink" | "signup", token_hash: made.properties.hashed_token });
  if (e3) { console.error("verifyOtp", e3.message); return { error: "Something went wrong. Please try again." }; }
  await sb.rpc("claim_member_invites");
  (await cookies()).set(WEDDING_COOKIE, row.wedding_id, weddingCookieOptions);
  redirect("/admin/setup");
}
