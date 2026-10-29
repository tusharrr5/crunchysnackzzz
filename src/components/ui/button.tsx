import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "accent" | "teal" | "mustard" | "whatsapp" | "outline" | "ink";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  accent: "bg-accent text-accent-fg",
  teal: "bg-teal text-ink",
  mustard: "bg-mustard text-ink",
  whatsapp: "bg-whatsapp text-ink",
  outline: "bg-white text-ink",
  ink: "bg-ink text-cream",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-11 px-4 text-sm gap-1.5",
  md: "min-h-12 px-5 text-base gap-2",
  lg: "min-h-14 px-7 text-lg gap-2.5",
};

export function buttonClasses(variant: Variant = "accent", size: Size = "md", extra = "") {
  return [
    "inline-flex items-center justify-center rounded-full font-bold leading-tight outline-ink press select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    extra,
  ].join(" ");
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ variant, size, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

type ExternalButtonProps = Omit<ComponentProps<"a">, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
};

/** For wa.me, tel: and other external links. */
export function ExternalButton({ variant, size, className, children, ...props }: ExternalButtonProps) {
  const external = typeof props.href === "string" && /^https?:/.test(props.href);
  return (
    <a
      className={buttonClasses(variant, size, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
    </a>
  );
}
