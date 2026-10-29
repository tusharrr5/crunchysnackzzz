"use client";

import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/seo-defaults";

/** Approximates how the page could appear in Google results. */
export function SerpPreview({ siteUrl, path, title, description }: { siteUrl: string; path: string; title: string; description: string }) {
  const host = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const crumbs = path.split("/").filter(Boolean);
  const shownTitle = title.length > META_TITLE_MAX ? `${title.slice(0, META_TITLE_MAX - 1)}…` : title;
  const shownDesc = description.length > META_DESCRIPTION_MAX ? `${description.slice(0, META_DESCRIPTION_MAX - 1)}…` : description;

  return (
    <figure className="rounded-2xl border-2 border-ink/10 bg-white p-4" aria-label="Google search result preview">
      <figcaption className="mb-3 text-xs font-bold tracking-wider text-muted uppercase">Google preview</figcaption>
      <div className="flex items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-peach text-xs">🥨</span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm text-[#202124]">Crunchy Snackzzz</p>
          <p className="truncate text-xs text-[#4d5156]">
            {host}
            {crumbs.map((c) => ` › ${c}`)}
          </p>
        </div>
      </div>
      <p className="mt-2 text-lg leading-snug text-[#1a0dab] [overflow-wrap:anywhere]">{shownTitle || "Page title"}</p>
      <p className="mt-1 text-sm leading-relaxed text-[#4d5156] [overflow-wrap:anywhere]">{shownDesc || "Meta description"}</p>
    </figure>
  );
}
