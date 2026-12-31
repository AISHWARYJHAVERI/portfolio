import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Activity, BriefcaseBusiness, GraduationCap, House, LayoutGrid, Mail, Moon, Sparkles, Sun, type LucideIcon } from "lucide-react";
import { profile } from "@/content/profile";
import { toggleNight, useNight } from "@/lib/night";

const links: { href: string; label: string; section: string | null; icon: LucideIcon; small?: boolean; wide?: boolean }[] = [
  { href: "/", label: "Home", section: "top", icon: House },
  { href: "/#work", label: "Work", section: "work", icon: LayoutGrid, small: true },
  { href: "/#experience", label: "Experience", section: "experience", icon: BriefcaseBusiness },
  { href: "/#internships", label: "Internships", section: "internships", icon: GraduationCap, wide: true },
  { href: "/#skills", label: "Skills", section: "skills", icon: Sparkles, small: true },
  { href: "/#contact", label: "Contact", section: "contact", icon: Mail },
  { href: "/status", label: "Status", section: null, icon: Activity },
];

/** Collapse after this much scroll; expand again near the top. The gap stops flicker at the boundary. */
const COLLAPSE_AT = 120;
const EXPAND_AT = 60;

/** The section whose top has passed the upper part of the screen. */
function currentSection(): string {
  let found = "top";
  for (const l of links) {
    const el = l.section && l.section !== "top" ? document.getElementById(l.section) : null;
    if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) found = l.section!;
  }
  return found;
}

/**
 * A full bar at the top of the page. Once you scroll it folds into the left
 * edge: a rail of icons on wide screens (hover to read the labels), and a round
 * menu button on small ones.
 */
export function Nav() {
  const { pathname } = useLocation();
  const night = useNight();
  const ModeIcon = night ? Sun : Moon;
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("top");
  const rootRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setCompact((was) => (was ? y > EXPAND_AT : y > COLLAPSE_AT));
      setSection(currentSection());
      if (y <= EXPAND_AT) setOpen(false);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const isOpen = open && compact;
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      buttonRef.current?.focus({ preventScroll: true });
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isOpen, close]);

  const isActive = (l: (typeof links)[number]) => (pathname === "/" ? l.section === section : l.href === pathname);

  return (
    <header ref={rootRef}>
      <nav aria-label="Main" data-compact={compact} data-open={isOpen} className="site-nav glass-nav surface-olive">
        {/* Full bar */}
        <div inert={compact} className="site-nav-bar">
          <Link to="/" className="flex min-w-0 items-baseline gap-3 whitespace-nowrap">
            <span className="font-display text-[16px] font-semibold tracking-tight text-ink">{profile.name}</span>
            <span className="hidden text-[13.5px] text-accent-text md:inline">{profile.title}</span>
          </Link>
          <ul className="flex items-center gap-0.5 text-[14px]">
            {links.slice(1).map((l) => (
              <li key={l.href} className={l.small ? undefined : l.wide ? "hidden lg:block" : "hidden sm:block"}>
                <Link to={l.href} className="block whitespace-nowrap rounded-full px-2.5 py-1.5 text-mist transition-colors hover:bg-veil/10 hover:text-ink sm:px-3">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                aria-label="Night mode"
                aria-pressed={night}
                onClick={(e) => toggleNight(e.currentTarget)}
                className="grid size-9 place-items-center rounded-full text-mist transition-colors hover:bg-veil/10 hover:text-ink"
              >
                <ModeIcon aria-hidden className="size-[17px]" />
              </button>
            </li>
          </ul>
        </div>

        {/* Left rail, and the menu on small screens */}
        <div inert={!compact} className="site-nav-rail">
          <button
            ref={buttonRef}
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setOpen(!isOpen)}
            className="grid size-[50px] shrink-0 place-items-center text-ink lg:hidden"
          >
            <span aria-hidden className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${isOpen ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-[2px] w-5 rounded-full bg-current transition-opacity duration-200 ${isOpen ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${isOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
          <ul className="site-nav-links">
            {links.map((l) => {
              const active = isActive(l);
              return (
                <li key={l.href}>
                  <Link
                    to={l.href}
                    onClick={(e) => {
                      close();
                      // Already home: "/" has no section to jump to, so go back up here.
                      if (l.href === "/" && pathname === "/") {
                        e.preventDefault();
                        window.scrollTo({ top: 0 });
                      }
                    }}
                    aria-current={active ? "true" : undefined}
                    className={`flex h-10 items-center gap-3.5 overflow-hidden whitespace-nowrap rounded-full px-[11px] text-[14.5px] font-medium transition-colors ${
                      active ? "bg-accent text-on-accent" : "text-mist hover:bg-veil/12 hover:text-ink"
                    }`}
                  >
                    <l.icon aria-hidden className="size-[18px] shrink-0" strokeWidth={2} />
                    <span className="site-nav-label">{l.label}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                aria-pressed={night}
                aria-label="Night mode"
                onClick={(e) => toggleNight(e.currentTarget)}
                className="flex h-10 w-full items-center gap-3.5 overflow-hidden whitespace-nowrap rounded-full px-[11px] text-[14.5px] font-medium text-mist transition-colors hover:bg-veil/12 hover:text-ink"
              >
                <ModeIcon aria-hidden className="size-[18px] shrink-0" strokeWidth={2} />
                <span className="site-nav-label">{night ? "Day" : "Night"}</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
