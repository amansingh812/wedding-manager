"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";
import { acceptSetupLink } from "./actions";

export default function WelcomeForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState>(acceptSetupLink.bind(null, token), {});
  return (
    <form action={action} className="space-y-4">
      {state.error && <p role="alert" className="font-semibold text-sindoor">{state.error}</p>}
      <button disabled={pending} className="min-h-12 w-full rounded-full bg-sindoor px-6 font-semibold text-ivory hover:bg-sindoor-dark disabled:opacity-60">{pending ? "Opening…" : "Start setting up"}</button>
    </form>
  );
}
