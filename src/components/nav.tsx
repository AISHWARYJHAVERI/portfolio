"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { profile } from "@/content/profile";

const links: { href: string; label: string; wide?: boolean }[] = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience", wide: true },
  { href: "/#skills", label: "Skills", wide: true },
  { href: "/#activity", label: "Activity", wide: true },
  { href: "/status", label: "Status" },
  { href: "/#contact", label: "Contact" },
];

/** Collapse after this much scroll; expand again near the top. The gap stops flicker at the boundary. */
const COLLAPSE_AT = 120;
const EXPAND_AT = 60;

/**
 * The full bar at the top of the page. Once you scroll down it shrinks into a
 * round button in the top-right corner; tapping it opens the menu.
 */
export function Nav() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setCompact((was) => (was ? y > EXPAND_AT : y > COLLAPSE_AT));
      if (y <= EXPAND_AT) setOpen(false);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Back at the top the full bar returns, so the menu closes with it.
  const isOpen = open && compact;

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    menuRef.current?.querySelector("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isOpen, close]);

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div ref={rootRef} className="relative mx-auto flex max-w-[1180px] justify-end">
        <nav
          aria-label="Main"
          className={`glass-nav surface-olive pointer-events-auto relative h-[52px] overflow-hidden rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            compact ? "w-[52px] outline-2 outline-accent/70" : "w-full"
          }`}
        >
          {/* Full bar */}
          <div
            inert={compact}
            className={`flex h-full items-center justify-between gap-4 pl-5 pr-2 transition-opacity duration-200 ${
              compact ? "opacity-0" : "opacity-100 delay-200"
            }`}
          >
            <Link href="/" className="whitespace-nowrap font-display text-[15px] font-semibold tracking-tight text-ink">
              <span className="sm:hidden">{profile.name.split(" ")[0]}</span>
              <span className="hidden sm:inline">{profile.name}</span>
            </Link>
            <ul className="flex items-center gap-0.5 text-[14px]">
              {links.map((l) => (
                <li key={l.href} className={l.wide ? "hidden sm:block" : undefined}>
                  <Link
                    href={l.href}
                    className="block whitespace-nowrap rounded-full px-3 py-1.5 text-mist transition-colors hover:bg-veil/8 hover:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Round button */}
          <button
            ref={buttonRef}
            type="button"
            inert={!compact}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls={menuId}
            onClick={() => setOpen(!isOpen)}
            className={`absolute inset-0 grid place-items-center rounded-full text-ink transition-opacity duration-200 hover:bg-veil/8 ${
              compact ? "opacity-100 delay-300" : "pointer-events-none opacity-0"
            }`}
          >
            <span aria-hidden className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${isOpen ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-[2px] w-5 rounded-full bg-current transition-opacity duration-200 ${isOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${isOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </nav>

        {/* Menu that opens from the round button */}
        <div
          inert={!isOpen}
          className={`glass-menu surface-olive pointer-events-auto absolute right-0 top-[calc(100%+10px)] w-64 origin-top-right rounded-[26px] p-2 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"
          }`}
        >
          <p className="px-4 pb-1 pt-3 font-display text-[15px] font-semibold tracking-tight text-ink">{profile.name}</p>
          <ul id={menuId} ref={menuRef} className="grid gap-0.5 text-[15px]">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => close(false)}
                  className="block rounded-[18px] px-4 py-2.5 text-body transition-colors hover:bg-veil/10 hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
