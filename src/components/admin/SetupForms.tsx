"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import type { FormState } from "@/app/admin/actions";
import { addCeremonies, approvePreview, askForChange, saveCouple, saveTheme, saveWords, sendForReview } from "@/app/admin/setup-actions";

export const field = "w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 disabled:bg-cream/50 disabled:text-quiet";
const card = "space-y-4 rounded-2xl border border-sand bg-white p-5 sm:p-6";

export function Labeled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-quiet">{hint}</span>}
    </label>
  );
}
export function Result({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="rounded-xl bg-[#fbe9e4] px-4 py-2.5 text-sm font-semibold text-sindoor">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xl bg-[#e6f0e8] px-4 py-2.5 text-sm font-semibold text-[#2f5d3a]">{state.message}</p>;
  return null;
}
export function Save({ pending, children, disabled }: { pending: boolean; children: React.ReactNode; disabled?: boolean }) {
  return <button disabled={pending || disabled} className="min-h-12 rounded-full bg-sindoor px-7 py-3 font-semibold text-ivory transition hover:bg-sindoor-dark disabled:opacity-60">{pending ? "Saving…" : children}</button>;
}

type V = Record<string, string>;

export function CoupleForm({ initial, locked }: { initial: V; locked: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCouple, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="space-y-5">
      <fieldset key={state.n ?? 0} disabled={locked} className="space-y-5">
        <section className={card}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Groom's name" hint="As it should appear on the invitation"><input name="groom" required maxLength={40} defaultValue={v.groom} className={field} /></Labeled>
            <Labeled label="Bride's name" hint="As it should appear on the invitation"><input name="bride" required maxLength={40} defaultValue={v.bride} className={field} /></Labeled>
            <Labeled label="Wedding date"><input name="date" type="date" required defaultValue={v.date} className={field} /></Labeled>
            <Labeled label="Wedding city"><input name="city" maxLength={60} placeholder="Udaipur" defaultValue={v.city} className={field} /></Labeled>
          </div>
        </section>
        <section className={card}>
          <h2 className="font-display text-2xl text-maroon">Families</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Groom's parents"><input name="groomParents" maxLength={120} placeholder="Smt. Kavita & Shri Rajesh Agarwal" defaultValue={v.groomParents} className={field} /></Labeled>
            <Labeled label="Groom's home town"><input name="groomPlace" maxLength={60} placeholder="Jaipur" defaultValue={v.groomPlace} className={field} /></Labeled>
            <Labeled label="Bride's parents"><input name="brideParents" maxLength={120} placeholder="Smt. Sunita & Shri Vikram Mehta" defaultValue={v.brideParents} className={field} /></Labeled>
            <Labeled label="Bride's home town"><input name="bridePlace" maxLength={60} placeholder="Udaipur" defaultValue={v.bridePlace} className={field} /></Labeled>
          </div>
        </section>
      </fieldset>
      <Result state={state} />
      {!locked && <Save pending={pending}>Save and continue</Save>}
    </form>
  );
}

export type PresetRow = { kind: string; name: string; subtitle: string; date: string; time: string };
export function AddCeremoniesForm({ presets, city }: { presets: PresetRow[]; city: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addCeremonies, {});
  const v = state.values;
  const d = (k: string, fallback: string) => (v ? v[k] ?? "" : fallback);
  return (
    <form action={action} className="space-y-4">
      <div key={state.n ?? 0} className="space-y-3">
        {presets.map((p) => (
          <fieldset key={p.kind} className="group rounded-2xl border border-sand bg-white p-4 has-checked:border-gold">
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" name={`on_${p.kind}`} defaultChecked={v ? v[`on_${p.kind}`] === "on" : p.kind === "wedding"} className="size-5 accent-sindoor" />
              <span className="font-display text-2xl text-maroon">{p.name}</span>
              <span className="font-deva text-quiet">{p.subtitle}</span>
            </label>
            <div className="mt-3 hidden gap-3 group-has-checked:grid sm:grid-cols-2">
              <Labeled label="Date"><input name={`date_${p.kind}`} type="date" defaultValue={d(`date_${p.kind}`, p.date)} className={field} /></Labeled>
              <Labeled label="Starts at"><input name={`time_${p.kind}`} type="time" defaultValue={d(`time_${p.kind}`, p.time)} className={field} /></Labeled>
              <Labeled label="Venue"><input name={`venue_${p.kind}`} maxLength={120} placeholder="Raj Bagh Palace" defaultValue={d(`venue_${p.kind}`, "")} className={field} /></Labeled>
              <Labeled label="City"><input name={`city_${p.kind}`} maxLength={60} defaultValue={d(`city_${p.kind}`, city)} className={field} /></Labeled>
            </div>
          </fieldset>
        ))}
      </div>
      <Result state={state} />
      <Save pending={pending}>Add ticked ceremonies</Save>
    </form>
  );
}

export type ThemeOption = { id: string; name: string; tagline: string; style: string; opening: string; thumb: string };
export function ThemeForm({ options, current, names, locked }: { options: ThemeOption[]; current: string; names: string; locked: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTheme, {});
  const [chosen, setChosen] = useState(current);
  return (
    <form action={action} className="space-y-5">
      <fieldset disabled={locked} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <legend className="sr-only">Choose a theme</legend>
        {options.map((t) => (
          <div key={t.id} className={`overflow-hidden rounded-2xl border-2 bg-white ${chosen === t.id ? "border-sindoor" : "border-sand"}`}>
            <label className="block cursor-pointer">
              <span className="relative block aspect-[3/4]"><Image src={t.thumb} alt="" fill sizes="240px" className="object-cover object-top" /></span>
              <span className="flex items-start gap-2.5 p-3">
                <input type="radio" name="theme" value={t.id} checked={chosen === t.id} onChange={() => setChosen(t.id)} className="mt-1 size-5 shrink-0 accent-sindoor" />
                <span><b className="block text-ink">{t.name}</b><span className="block text-sm text-quiet">{t.opening}</span></span>
              </span>
            </label>
            <a href={`/demo/${t.id}?${names}`} target="_blank" className="block border-t border-sand px-3 py-3 text-sm font-semibold text-sindoor">See it with your names</a>
          </div>
        ))}
      </fieldset>
      <Result state={state} />
      {!locked && <Save pending={pending} disabled={!chosen}>Use this theme</Save>}
    </form>
  );
}

export function WordsForm({ initial, locked }: { initial: V; locked: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveWords, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="space-y-5">
      <fieldset key={state.n ?? 0} disabled={locked} className="space-y-5">
        <section className={card}>
          <Labeled label="Whose name comes first?">
            <select name="firstName" defaultValue={v.firstName || "groom"} className={field}><option value="groom">Groom first</option><option value="bride">Bride first</option></select>
          </Labeled>
          <Labeled label="Blessings from" hint="Grandparents or elders, shown near the end"><input name="blessingFrom" maxLength={160} placeholder="Dadi Shanti Devi & Nani Kamla Devi" defaultValue={v.blessingFrom} className={field} /></Labeled>
          <Labeled label="Their message"><textarea name="blessingText" rows={2} maxLength={300} placeholder="Two families, one home. Come bless our children." defaultValue={v.blessingText} className={field} /></Labeled>
          <Labeled label="Signed by"><input name="signedBy" maxLength={120} placeholder="The Agarwal & Mehta families" defaultValue={v.signedBy} className={field} /></Labeled>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="invocation" defaultChecked={v.invocation === "on"} className="size-5 shrink-0 accent-sindoor" />
            <span>Show the Ganesh blessing <span className="block text-sm text-quiet">॥ श्री गणेशाय नमः ॥ and the shloka. Untick if it isn&apos;t part of your wedding.</span></span>
          </label>
        </section>
        <section className={card}>
          <Labeled label="WhatsApp message" hint="{name} becomes the family's name and {link} their own invitation link."><textarea name="message" rows={4} required maxLength={1000} defaultValue={v.message} className={field} /></Labeled>
        </section>
      </fieldset>
      <Result state={state} />
      {!locked && <Save pending={pending}>Save and continue</Save>}
    </form>
  );
}

export function ReviewButton({ kind, disabled }: { kind: "review" | "approve"; disabled?: boolean }) {
  const [state, action, pending] = useActionState<FormState>(kind === "review" ? sendForReview : approvePreview, {});
  return (
    <form action={action} className="space-y-3">
      {!state.ok && <Save pending={pending} disabled={disabled}>{kind === "review" ? "Send to PlanMyMarriage for review" : "Approve this invitation"}</Save>}
      <Result state={state} />
    </form>
  );
}

export function RequestForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(askForChange, {});
  return (
    <form action={action} className={card}>
      <Labeled label="What should we change?" hint="For example: please change the wedding date to 12 March, or correct the spelling of my father's name.">
        <textarea key={state.n ?? 0} name="body" rows={4} required minLength={3} maxLength={1000} defaultValue={state.values?.body ?? ""} className={field} />
      </Labeled>
      <Result state={state} />
      <div className="flex flex-wrap items-center gap-4"><Save pending={pending}>Send request</Save><Link href="/admin/ceremonies" className="font-semibold text-sindoor">Times and venues you can edit yourself</Link></div>
    </form>
  );
}
