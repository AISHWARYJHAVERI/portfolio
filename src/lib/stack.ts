/**
 * Maps package.json dependency names to the technology names shown on the page.
 * Order matters only for display: earlier entries are shown first.
 */
const DEP_MAP: [RegExp, string][] = [
  [/^react-native$/, "React Native"],
  [/^expo$/, "Expo"],
  [/^next$/, "Next.js"],
  [/^react$/, "React"],
  [/^vue$/, "Vue"],
  [/^typescript$/, "TypeScript"],
  [/^vite$/, "Vite"],
  [/^tailwindcss$|^@tailwindcss\//, "Tailwind CSS"],
  [/^bootstrap$|^react-bootstrap$/, "Bootstrap"],
  [/^primereact$/, "PrimeReact"],
  [/^express$/, "Express"],
  [/^hono$/, "Hono"],
  [/^mongoose$/, "Mongoose"],
  [/^mongodb$/, "MongoDB"],
  [/^firebase$|^firebase-admin$/, "Firebase"],
  [/^@supabase\//, "Supabase"],
  [/^@google\/genai$|^@google\/generative-ai$/, "Gemini"],
  [/^openai$/, "OpenAI"],
  [/^react-router(-dom)?$/, "React Router"],
  [/^motion$|^framer-motion$/, "Motion"],
  [/^axios$/, "Axios"],
  [/^xlsx$|^exceljs$/, "SheetJS / Excel"],
  [/^@emailjs\//, "EmailJS"],
  [/^jsonwebtoken$/, "JWT"],
  [/^bcrypt(js)?$/, "bcrypt"],
  [/^chart\.js$|^recharts$/, "Charts"],
  [/^@dnd-kit\//, "dnd kit"],
  [/^vitest$/, "Vitest"],
  [/^jest$/, "Jest"],
  [/^@testing-library\//, "Testing Library"],
  [/^wrangler$/, "Cloudflare Workers"],
  [/^lucide-react$/, "Lucide"],
  [/^qrcode|qr-code|^html5-qrcode$|^jsqr$|^@zxing\//, "QR / barcode"],
];

export function stackFromDeps(depNames: string[]): string[] {
  const found = new Set<string>();
  for (const [re, label] of DEP_MAP) {
    if (depNames.some((d) => re.test(d))) found.add(label);
  }
  return [...found];
}

export function mergeStack(...lists: (string[] | undefined)[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const list of lists) {
    for (const item of list ?? []) {
      const k = item.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        out.push(item);
      }
    }
  }
  return out;
}
