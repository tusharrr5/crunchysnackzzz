import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";

export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border-2 border-ink bg-white p-6 shadow-[var(--shadow-sticker-lg)] sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <LogoMark size={48} />
          <div>
            <p className="font-display text-lg leading-none font-extrabold">Crunchy Snackzzz</p>
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Admin portal</p>
          </div>
        </div>
        <h1 className="font-display text-3xl font-extrabold">{title}</h1>
        {description && <div className="mt-1 mb-6 text-muted">{description}</div>}
        {children}
      </div>
    </main>
  );
}
