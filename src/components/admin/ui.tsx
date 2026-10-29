"use client";

import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border-2 border-ink/15 bg-white px-3.5 py-2.5 text-base text-ink transition-colors placeholder:text-muted/60 hover:border-ink/30 focus:border-ink focus:outline-none aria-[invalid=true]:border-danger";

export function Card({ title, description, children, actions }: { title?: string; description?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border-2 border-ink/10 bg-white p-4 shadow-sm sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-xl font-bold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

interface FieldProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  counter?: { value: number; max: number; warnAt?: number };
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
  className?: string;
}

export function Field({ label, hint, error, counter, children, className = "" }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold">
          {label}
        </label>
        {counter && <CharCounter {...counter} />}
      </div>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-semibold text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function CharCounter({ value, max, warnAt }: { value: number; max: number; warnAt?: number }) {
  const over = value > max;
  const warn = !over && warnAt !== undefined && value > warnAt;
  return (
    <span
      className={`text-xs font-bold tabular-nums ${over ? "text-danger" : warn ? "text-pink-ink" : "text-muted"}`}
      aria-live="polite"
    >
      {value}/{max}
    </span>
  );
}

export const TextInput = forwardRef<HTMLInputElement, ComponentProps<"input">>(function TextInput({ className = "", ...props }, ref) {
  return <input ref={ref} className={`${inputClass} min-h-11 ${className}`} {...props} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function TextArea({ className = "", ...props }, ref) {
  return <textarea ref={ref} className={`${inputClass} min-h-28 leading-relaxed ${className}`} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select">>(function Select({ className = "", ...props }, ref) {
  return <select ref={ref} className={`${inputClass} min-h-11 ${className}`} {...props} />;
});

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-sm font-bold">
          {label}
        </label>
        {description && <p className="text-xs text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-ink transition-colors disabled:opacity-50 ${
          checked ? "bg-teal" : "bg-ink/10"
        }`}
      >
        <span
          aria-hidden
          className={`inline-block size-5 rounded-full border-2 border-ink bg-white transition-transform ${checked ? "translate-x-7" : "translate-x-1"}`}
        />
      </button>
    </div>
  );
}

type BtnVariant = "primary" | "secondary" | "danger" | "ghost";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-ink text-cream hover:bg-ink/85",
  secondary: "bg-white text-ink border-2 border-ink/15 hover:border-ink/40",
  danger: "bg-danger text-white hover:bg-danger/90",
  ghost: "bg-transparent text-ink hover:bg-ink/5",
};

export function AdminButton({
  variant = "primary",
  className = "",
  loading,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: BtnVariant; loading?: boolean }) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BTN[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "good" | "warn" | "bad"; children: ReactNode }) {
  const tones = {
    neutral: "bg-ink/5 text-ink",
    good: "bg-teal-soft text-teal-ink",
    warn: "bg-mustard-soft text-ink",
    bad: "bg-pink-soft text-pink-ink",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-ink/[0.07] ${className}`} aria-hidden />;
}
