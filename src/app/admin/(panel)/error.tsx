"use client";

import { useEffect } from "react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-white p-8 text-center">
      <p className="font-display text-3xl font-extrabold">Something went wrong</p>
      <p className="mt-2 text-muted">The page couldn&apos;t load. Check your connection and try again.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-11 rounded-xl bg-ink px-5 font-bold text-cream">
        Try again
      </button>
    </div>
  );
}
