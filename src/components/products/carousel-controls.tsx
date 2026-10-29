"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

export function CarouselControls({ trackId }: { trackId: string }) {
  const scroll = (direction: 1 | -1) => {
    const track = document.getElementById(trackId);
    if (!track) return;
    const item = track.querySelector("li");
    const step = item ? item.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };
  return (
    <div className="mb-4 flex justify-end gap-2">
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Previous featured products"
        aria-controls={trackId}
        className="inline-flex size-11 items-center justify-center rounded-full bg-white sticker-sm press"
      >
        <ChevronLeftIcon />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Next featured products"
        aria-controls={trackId}
        className="inline-flex size-11 items-center justify-center rounded-full bg-mustard sticker-sm press"
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
}
