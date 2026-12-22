"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/admin/actions";
import { addPayment, answerRequest, createSetupLink, createWedding, setStage, updateWedding, type LinkState } from "@/app/studio/actions";
import { field, Labeled, Result, Save } from "@/components/admin/SetupForms";

type V = Record<string, string>;
type Theme = { id: string; name: string };
const card = "rounded-2xl border border-sand bg-white p-5 sm:p-6";
const quiet = "min-h-11 rounded-full border border-sand bg-white px-5 font-semibold text-ink hover:border-gold disabled:opacity-60";

function CoupleFields({ v, themes }: { v: V; themes: Theme[] }) {
  return (
    <>
      <Labeled label="Groom's name"><input name="groom" required maxLength={40} defaultValue={v.groom} className={field} /></Labeled>
      <Labeled label="Bride's name"><input name="bride" required maxLength={40} defaultValue={v.bride} className={field} /></Labeled>
      <Labeled label="Wedding date"><input name="date" type="date" required defaultValue={v.date} className={field} /></Labeled>
      <Labeled label="Theme"><select name="theme" defaultValue={v.theme} className={field}>{themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Labeled>
      <Labeled label="Contact person"><input name="contact_name" maxLength={80} defaultValue={v.contact_name} className={field} /></Labeled>
      <Labeled label="WhatsApp number"><input name="contact_phone" inputMode="tel" maxLength={30} placeholder="98765 43210" defaultValue={v.contact_phone} className={field} /></Labeled>
    </>
  );
}

export function NewWeddingForm({ themes }: { themes: Theme[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createWedding, {});
  const v = state.values ?? { theme: themes[0]?.id ?? "" };
  return (
    <form action={action} className={`${card} space-y-5`}>
      <div key={state.n ?? 0} className="grid gap-4 sm:grid-cols-2">
        <CoupleFields v={v} themes={themes} />
        <Labeled label="Their email" hint="They sign in with this. It can't be your own studio email."><input name="email" type="email" required maxLength={200} defaultValue={v.email} className={field} /></Labeled>
      </div>
      <Result state={state} />
      <Save pending={pending}>Add customer</Save>
    </form>
  );
}

export function EditWeddingForm({ id, initial, themes }: { id: string; initial: V; themes: Theme[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateWedding.bind(null, id), {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="space-y-5">
      <div key={state.n ?? 0} className="grid gap-4 sm:grid-cols-2">
        <CoupleFields v={v} themes={themes} />
        <Labeled label="Contact email"><input name="contact_email" type="email" maxLength={200} defaultValue={v.contact_email} className={field} /></Labeled>
        <Labeled label="Guest links stop after"><input name="live_until" type="date" defaultValue={v.live_until} className={field} /></Labeled>
        <Labeled label="Address name" hint={`Their page: /i/${v.slug}`}><input name="slug" required maxLength={60} defaultValue={v.slug} className={field} /></Labeled>
        <Labeled label="Design" hint="Changing this changes what guests see on links already sent.">
          <select name="design" defaultValue={v.design} className={field}><option value="theme">Painted theme</option><option value="classic">First family design</option></select>
        </Labeled>
      </div>
      <Result state={state} />
      <Save pending={pending}>Save details</Save>
    </form>
  );
}

export function SetupLinkForm({ id, people }: { id: string; people: { email: string; name: string }[] }) {
  const [state, action, pending] = useActionState<LinkState, FormData>(createSetupLink.bind(null, id), {});
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!state.link) return;
    try { await navigator.clipboard.writeText(state.link); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <div className="space-y-4">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1"><Labeled label="Who is it for?"><select name="email" className={field}>{people.map((p) => <option key={p.email} value={p.email}>{p.name} ({p.email})</option>)}</select></Labeled></div>
        <Save pending={pending}>{state.link ? "Make a new one" : "Make setup link"}</Save>
      </form>
      {state.error && <p role="alert" className="text-sm font-semibold text-sindoor">{state.error}</p>}
      {state.link && (
        <div role="status" className="space-y-3 rounded-xl bg-cream p-4">
          <p className="text-sm text-muted">Copy it now: it won&apos;t be shown again. Works for 7 days. Anyone who has it can open this couple&apos;s dashboard.</p>
          <input readOnly value={state.link} aria-label="Setup link" onFocus={(e) => e.currentTarget.select()} className={field} />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={copy} className={quiet}>{copied ? "Copied" : "Copy link"}</button>
            {state.whatsapp && <a href={state.whatsapp} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-full bg-[#1b7f45] px-5 font-semibold text-white no-underline">Send on WhatsApp</a>}
          </div>
        </div>
      )}
    </div>
  );
}

export type StageAction = { to: string; label: string; primary?: boolean };
export function StageForm({ id, actions, askAnyway }: { id: string; actions: StageAction[]; askAnyway: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setStage.bind(null, id), {});
  return (
    <form action={action} className="space-y-4">
      {askAnyway && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="anyway" value="yes" className="size-5 accent-sindoor" /><span>Publish even though the couple hasn&apos;t approved this version</span></label>}
      <div className="flex flex-wrap gap-3">
        {actions.map((a) => <button key={a.to} name="to" value={a.to} disabled={pending} className={a.primary ? "min-h-11 rounded-full bg-sindoor px-6 font-semibold text-ivory hover:bg-sindoor-dark disabled:opacity-60" : quiet}>{a.label}</button>)}
      </div>
      <Result state={state} />
    </form>
  );
}

export function PaymentForm({ id, today }: { id: string; today: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addPayment.bind(null, id), {});
  const v = state.values ?? { paid_on: today, method: "upi" };
  return (
    <form action={action} className="space-y-4">
      <div key={state.n ?? 0} className="grid gap-4 sm:grid-cols-2">
        <Labeled label="Amount received"><input name="amount" required inputMode="decimal" defaultValue={v.amount} className={field} /></Labeled>
        <Labeled label="Received on"><input name="paid_on" type="date" required defaultValue={v.paid_on} className={field} /></Labeled>
        <Labeled label="Paid by"><select name="method" defaultValue={v.method} className={field}><option value="upi">UPI</option><option value="bank">Bank transfer</option><option value="cash">Cash</option><option value="other">Other</option></select></Labeled>
        <Labeled label="Reference"><input name="reference" maxLength={80} placeholder="UPI reference" defaultValue={v.reference} className={field} /></Labeled>
      </div>
      <Result state={state} />
      <Save pending={pending}>Record payment</Save>
    </form>
  );
}

export function AnswerForm({ request }: { request: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(answerRequest, {});
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="request" value={request} />
      <Labeled label="Reply to the couple"><textarea name="reply" rows={2} maxLength={1000} defaultValue={state.values?.reply ?? ""} className={field} /></Labeled>
      <Result state={state} />
      <div className="flex flex-wrap gap-3">
        <button name="status" value="done" disabled={pending} className={quiet}>Mark done</button>
        <button name="status" value="declined" disabled={pending} className={quiet}>Can&apos;t do this</button>
      </div>
    </form>
  );
}
