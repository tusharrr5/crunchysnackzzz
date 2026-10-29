import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/seo-defaults";

export function LogoMark({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/crunchy-snackzzz-logo-192.png"
      alt={`${BRAND_NAME} logo`}
      width={size}
      height={size}
      sizes={`${size}px`}
      className={className}
    />
  );
}

export function LogoLink({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="group flex min-h-11 items-center gap-2.5 rounded-full" aria-label={`${BRAND_NAME} — home`}>
      <LogoMark size={46} className="shrink-0 transition-transform duration-300 group-hover:-rotate-12" />
      <span
        className={`font-display text-xl leading-none font-extrabold tracking-tight whitespace-nowrap sm:text-2xl ${
          inverted ? "text-cream" : "text-ink"
        }`}
      >
        Crunchy <span className={inverted ? "text-mustard" : "text-pink-ink"}>Snackzzz</span>
      </span>
    </Link>
  );
}
