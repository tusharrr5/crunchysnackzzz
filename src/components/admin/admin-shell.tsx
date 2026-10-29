"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { signOut } from "@/app/admin/_actions/auth";
import { LogoMark } from "@/components/brand/logo";
import { CloseIcon, MenuIcon } from "@/components/icons";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/products", label: "Products", icon: "🥨" },
  { href: "/admin/categories", label: "Categories", icon: "🗂️" },
  { href: "/admin/faqs", label: "FAQs", icon: "❓" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

/** Active-link highlighting needs the URL; the fallback is the same list without highlighting. */
function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavItems pathname="" onNavigate={onNavigate} />}>
      <ActiveNavItems onNavigate={onNavigate} />
    </Suspense>
  );
}

function ActiveNavItems({ onNavigate }: { onNavigate?: () => void }) {
  return <NavItems pathname={usePathname()} onNavigate={onNavigate} />;
}

function NavItems({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="grid gap-1">
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold transition-colors ${
                active ? "bg-ink text-cream" : "text-ink hover:bg-ink/5"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarFooter() {
  return (
    <div className="grid gap-1 border-t border-ink/10 pt-3">
      <a
        href="/"
        target="_blank"
        rel="noopener"
        className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold text-ink hover:bg-ink/5"
      >
        <span aria-hidden>🌐</span> View live site
      </a>
      <form action={signOut}>
        <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 font-semibold text-danger hover:bg-danger/5">
          <span aria-hidden>↩</span> Sign out
        </button>
      </form>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-4 border-r border-ink/10 bg-white p-4 lg:flex">
        <Link href="/admin" className="flex items-center gap-2 px-2 py-1">
          <LogoMark size={40} />
          <span className="font-display text-lg leading-tight font-extrabold">
            Crunchy Snackzzz
            <span className="block text-xs font-semibold tracking-wider text-muted uppercase">Admin</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="flex-1">
          <NavList />
        </nav>
        <SidebarFooter />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-ink/10 bg-white/95 px-4 backdrop-blur lg:hidden">
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark size={36} />
            <span className="font-display font-extrabold">Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="admin-mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-ink/15"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </header>
        {open && (
          <div id="admin-mobile-nav" className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col gap-4 overflow-y-auto bg-white p-4 lg:hidden">
            <nav aria-label="Admin">
              <NavList onNavigate={() => setOpen(false)} />
            </nav>
            <SidebarFooter />
          </div>
        )}
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
