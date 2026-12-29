import { useSyncExternalStore } from "react";

/** Night mode: data-mode="dark" on <html>. index.html restores it before the first paint. */
const KEY = "portfolio-mode";
const listeners = new Set<() => void>();

const isNight = () => document.documentElement.dataset.mode === "dark";

function apply(night: boolean) {
  const root = document.documentElement;
  if (night) root.dataset.mode = "dark";
  else delete root.dataset.mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--page").trim());
  try {
    localStorage.setItem(KEY, night ? "dark" : "light");
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  listeners.forEach((l) => l());
}

/** Switches modes. The new one spreads out from the given element, like light from a lamp. */
export function toggleNight(from: Element) {
  const night = !isNight();
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(night);

  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = Math.max(0, box.top + box.height / 2);
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(() => apply(night));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.4, 0, 0.1, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {
      // The browser skipped the animation; the mode has still changed.
    });
}

export function useNight(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    isNight,
  );
}
