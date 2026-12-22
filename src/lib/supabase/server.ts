import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";

/** True when family login is configured (publishable key present at runtime). */
export function authConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

/**
 * Supabase client acting as the signed-in family member (RLS applies).
 * Uses the publishable key; never the secret key.
 */
export async function createAuthClient() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // called from a Server Component: middleware refreshes the session instead
        }
      },
    },
  });
}

/** Full-rights client for the few server jobs that run before or without a login. Never send its results to a page unchecked. */
export function createServiceClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Which wedding the dashboard is showing, for people on more than one (and for the studio). */
export const WEDDING_COOKIE = "pmm_wedding";
export const weddingCookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 90 } as const;

export type Membership = {
  weddingId: string;
  weddingTitle: string;
  /** Address name of the couple's home page: /i/<slug>. */
  weddingSlug: string;
  name: string;
  role: "admin" | "family";
  email: string;
  currency: "INR" | "NPR";
  /** 'classic' is the first family design; 'theme' uses the painted themes. */
  design: "classic" | "theme";
  isPublished: boolean;
  /** True when a studio admin opened this couple's dashboard. */
  viaStudio: boolean;
};

export type Access = {
  userId: string | null;
  email: string | null;
  studio: { name: string } | null;
  weddings: { id: string; title: string }[];
  member: Membership | null;
};

type WeddingBits = { id: string; title: string; slug: string; currency: "INR" | "NPR"; design: "classic" | "theme"; is_published: boolean };
const WEDDING_BITS = "id, title, slug, currency, design, is_published";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Who is signed in and which wedding they are working on. The cookie only picks between weddings
 * the person can already open: every read below still goes through the database's own rules.
 */
export const getAccess = cache(async (): Promise<Access> => {
  const sb = await createAuthClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { userId: null, email: null, studio: null, weddings: [], member: null };
  const email = user.email ?? null;
  const [{ data: rows }, { data: st }] = await Promise.all([
    sb.from("members").select(`name, role, weddings(${WEDDING_BITS})`).eq("user_id", user.id),
    sb.from("studio_admins").select("name").eq("user_id", user.id).maybeSingle(),
  ]);
  const studio = st ? { name: st.name as string } : null;
  const mine = ((rows ?? []) as unknown as { name: string; role: "admin" | "family"; weddings: WeddingBits | null }[])
    .filter((r): r is { name: string; role: "admin" | "family"; weddings: WeddingBits } => Boolean(r.weddings))
    .sort((a, b) => a.weddings.title.localeCompare(b.weddings.title));
  const weddings = mine.map((r) => ({ id: r.weddings.id, title: r.weddings.title }));

  const toMember = (w: WeddingBits, name: string, role: "admin" | "family", viaStudio: boolean): Membership => ({
    weddingId: w.id, weddingTitle: w.title, weddingSlug: w.slug, name, role, email: email ?? "",
    currency: w.currency, design: w.design, isPublished: w.is_published, viaStudio,
  });

  const wanted = (await cookies()).get(WEDDING_COOKIE)?.value;
  const picked = mine.find((r) => r.weddings.id === wanted);
  if (picked) return { userId: user.id, email, studio, weddings, member: toMember(picked.weddings, picked.name, picked.role, false) };
  if (studio && wanted && UUID_RE.test(wanted)) {
    const { data: w } = await sb.from("weddings").select(WEDDING_BITS).eq("id", wanted).maybeSingle();
    if (w) return { userId: user.id, email, studio, weddings, member: toMember(w as unknown as WeddingBits, studio.name, "admin", true) };
  }
  const first = mine[0];
  return { userId: user.id, email, studio, weddings, member: first ? toMember(first.weddings, first.name, first.role, false) : null };
});

/** The signed-in user's membership of the wedding they are working on, or null. */
export async function getMembership(): Promise<{ email: string | null; member: Membership | null }> {
  const { email, member } = await getAccess();
  return { email, member };
}

/** The studio admin using this page, or null. Every studio page and action checks this; the database checks again. */
export async function getStudio(): Promise<{ name: string; email: string; userId: string } | null> {
  if (!authConfigured()) return null;
  const { studio, email, userId } = await getAccess();
  return studio && userId ? { name: studio.name, email: email ?? "", userId } : null;
}
