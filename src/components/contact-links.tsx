import { existsSync } from "node:fs";
import path from "node:path";
import { profile } from "@/content/profile";
import { ButtonLink } from "./bits";

/** Contact buttons; any field left empty in src/content/profile.ts is hidden. */
export function ContactLinks({ emphasise = false }: { emphasise?: boolean }) {
  const c = profile.contact;
  const links = [
    c.email && { href: `mailto:${c.email}`, label: "Email me" },
    c.linkedin && { href: c.linkedin, label: "LinkedIn" },
    c.github && { href: c.github, label: "GitHub" },
    c.resume && existsSync(path.join(process.cwd(), "public", c.resume)) && { href: c.resume, label: "Download resume" },
  ].filter(Boolean) as { href: string; label: string }[];

  return links.map((l, i) => (
    <ButtonLink key={l.href} href={l.href} primary={emphasise && i === 0}>
      {l.label}
    </ButtonLink>
  ));
}
