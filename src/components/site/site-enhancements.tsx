"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll reveal that never hides content from crawlers or no-JS visitors:
 * only elements that are below the fold *when this runs* get hidden, and they
 * are revealed as soon as they approach the viewport.
 */
function useScrollReveal(pathname: string) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    const fold = window.innerHeight;
    document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => {
      el.dataset.revealed = "";
      if (el.getBoundingClientRect().top > fold) {
        el.classList.add("reveal-pending");
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [pathname]);
}

export function SiteEnhancements() {
  const pathname = usePathname();
  useScrollReveal(pathname);
  return null;
}
