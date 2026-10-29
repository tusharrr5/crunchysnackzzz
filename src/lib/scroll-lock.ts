/** Stop the page behind an open overlay (mobile menu, cart) from scrolling. */
export function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
