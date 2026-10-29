import type { ReactNode } from "react";
import { SnackIcon } from "@/components/snacks/snack-icon";
import type { SnackKind } from "@/components/snacks/snack-kinds";

interface Props {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  snack?: SnackKind;
  align?: "left" | "center";
  as?: "h1" | "h2";
}

/**
 * Section heading with a small floating snack beside it. The slot shows a flat
 * SVG snack on first paint; the shared 3D decor canvas replaces it once loaded.
 */
export function SectionHeading({ id, eyebrow, title, intro, snack, align = "left", as: Tag = "h2" }: Props) {
  const centered = align === "center";
  return (
    <div className={`mb-8 sm:mb-10 ${centered ? "mx-auto max-w-2xl text-center" : "max-w-3xl"}`} data-reveal>
      {eyebrow && (
        <p className="mb-3 inline-flex -rotate-2 rounded-full bg-mustard px-4 py-1 font-display text-base tracking-wider text-ink uppercase outline-ink">
          {eyebrow}
        </p>
      )}
      <div className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
        <Tag id={id} className="text-[2.35rem] leading-[0.95] text-ink uppercase sm:text-5xl lg:text-6xl">
          {title}
        </Tag>
        {snack && <SnackSlot kind={snack} />}
      </div>
      {intro && <div className="mt-3 text-lg text-muted">{intro}</div>}
    </div>
  );
}

export function SnackSlot({ kind, className = "size-12 sm:size-16" }: { kind: SnackKind; className?: string }) {
  return (
    <span data-snack-slot={kind} aria-hidden className={`relative inline-block shrink-0 ${className}`}>
      <SnackIcon kind={kind} className="snack-slot-fallback size-full will-change-transform motion-safe:animate-float" />
    </span>
  );
}
