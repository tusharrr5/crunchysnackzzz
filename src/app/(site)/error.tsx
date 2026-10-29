"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page max-w-2xl py-24 text-center">
      <p className="font-display text-6xl font-extrabold">Oh crumbs!</p>
      <h1 className="mt-3 text-2xl font-bold">Something went wrong loading this page.</h1>
      <p className="mt-3 text-muted">Please try again — if it keeps happening, message us on WhatsApp and we&apos;ll help.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="min-h-12 rounded-full bg-mustard px-6 font-bold sticker">
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-cream px-6 font-bold sticker">
          Back to home
        </Link>
      </div>
    </section>
  );
}
