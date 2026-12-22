import type { Metadata } from "next";
import Image from "next/image";
import WelcomeForm from "./WelcomeForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Set up your invitation", robots: { index: false, follow: false } };

export default async function WelcomePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="mx-auto flex min-h-svh max-w-[460px] flex-col justify-center bg-ivory px-6 py-12 text-center">
      <Image src="/images/kalash.webp" alt="" width={88} height={88} className="mx-auto" />
      <h1 className="mt-5 font-display text-4xl text-maroon">Welcome to PlanMyMarriage</h1>
      <p className="mb-8 mt-3 text-muted">Fill in your names, ceremonies and guests, choose a theme, and see your invitation before anyone else does. It saves as you go.</p>
      <WelcomeForm token={token} />
    </main>
  );
}
