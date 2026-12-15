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

export function Nav() {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className="glass-nav surface-olive mx-auto flex max-w-[1180px] items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2"
      >
        <Link href="/" className="whitespace-nowrap font-display text-[15px] font-semibold tracking-tight text-ink">
          <span className="sm:hidden">{profile.name.split(" ")[0]}</span>
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>
        <ul className="flex items-center gap-0.5 overflow-x-auto text-[14px] [scrollbar-width:none]">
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
      </nav>
    </header>
  );
}
