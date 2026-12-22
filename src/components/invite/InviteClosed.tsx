import Image from "next/image";

/** Shown to a guest whose link is right but whose invitation isn't open: not published yet, or finished. */
export default function InviteClosed({ state, title }: { state: "not_ready" | "ended"; title: string }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-[480px] flex-col items-center justify-center gap-5 bg-ivory px-8 text-center">
      <Image src="/images/kalash.webp" alt="" width={88} height={88} />
      <h1 className="font-display text-4xl text-maroon">{state === "ended" ? "Thank you for celebrating with us" : "This invitation isn\u2019t open yet"}</h1>
      <p className="text-base leading-relaxed text-muted">
        {state === "ended" ? `The invitation for ${title} has now closed.` : "The family is still getting it ready. Please open the same link again a little later."}
      </p>
    </main>
  );
}
