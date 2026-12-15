import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { Nav } from "@/components/nav";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], display: "swap" });
const body = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${profile.name} · ${profile.title}`, template: `%s · ${profile.name}` },
  description: profile.intro,
};

const THEME_COLOR = { desert: "#e9d2b0", harbor: "#08131c" } as const;

export const viewport: Viewport = { themeColor: THEME_COLOR[profile.theme] };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme={profile.theme} className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh">
        <div className="backdrop" aria-hidden>
          <div className="backdrop-grain" />
        </div>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="mx-auto w-full max-w-[1180px] px-5 pb-24 sm:px-8">
          {children}
        </main>
        <footer className="mx-auto max-w-[1180px] px-5 pb-12 text-sm text-fog sm:px-8">
          Built with Next.js and SQLite. Project data comes from GitHub, and live sites are checked every 10 minutes.
        </footer>
      </body>
    </html>
  );
}
