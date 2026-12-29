/**
 * Curation layered on top of what the GitHub sync fetches.
 * GitHub supplies descriptions, languages, stack, commits, README and live URL;
 * this file adds what GitHub can't know: a cleaner title, a category, the order
 * of featured work, and the points worth highlighting.
 */
export type Category = "AI & ML" | "Full-stack" | "Data science";

export type ProjectOverride = {
  title?: string;
  tagline?: string;
  category: Category;
  /** Lower comes first. Featured projects get the large panels on the home page. */
  featured?: number;
  highlights?: string[];
  /** Extra stack items GitHub can't detect (e.g. Python libraries in notebooks). */
  extraStack?: string[];
  /** Use a different live URL than the repo's homepage field. */
  liveUrl?: string | null;
  hidden?: boolean;
};

export const overrides: Record<string, ProjectOverride> = {
  Wishlist: {
    title: "Wishlist",
    tagline: "Snap a photo of anything and see today's lowest price across Indian stores.",
    category: "AI & ML",
    featured: 1,
    highlights: [
      "Google Lens plus Gemini identifies the exact product, flavour, size and pack count from a photo",
      "Searches Amazon.in, Flipkart and Google Shopping in parallel, then filters out accessories and resellers",
      "Supabase Postgres with row-level security and anonymous sign-in; no account needed",
      "Edge Function keeps API keys off the client; a photo lookup takes about 10 seconds",
    ],
    extraStack: ["Gemini", "SerpAPI", "Cloudflare Workers", "Supabase Edge Functions"],
  },
  "Ellynt-AI-QC-Check": {
    title: "Ellynt AI QC Check",
    tagline: "Tablet app that walks factory operators through a 22-point motherboard inspection.",
    category: "AI & ML",
    featured: 2,
    // Company app: show the preview picture only, never the address.
    liveUrl: null,
    highlights: [
      "React Native (Expo) app built for tablets, with barcode-gun and camera scanning of 13 formats",
      "Operator IDs assigned with Firestore transactions so two tablets never collide",
      "Inspections sync live across devices and export to long-row Excel reports",
    ],
    extraStack: ["React Native", "Expo", "Firebase", "Firestore"],
  },
  "HoneyBunny.Events": {
    title: "HoneyBunny Events",
    tagline: "Event-management CRM: guests, RSVPs, hospitality, pick-ups, crew and budgets.",
    category: "Full-stack",
    featured: 3,
    highlights: [
      "Multi-tenant workspaces with Admin, Manager, Member and Viewer roles",
      "Public RSVP links with unguessable tokens; answers sync back to the guest list",
      "Firestore rules covered by 72 attack/allow tests against the emulator",
      "Route-level code splitting; Firestore loads only after sign-in",
    ],
  },
  "Verve-AI": {
    title: "Verve AI",
    tagline: "Mock interviews that listen, ask follow-ups and show you what to fix.",
    category: "Full-stack",
    featured: 4,
    highlights: [
      "Four tracks and four seniority levels, each scored against its own target",
      "Answer by voice, text or in a code editor, with a live transcript",
      "Reports cover structure, clarity, pace and filler words, with a sample answer for each question",
      "A rule-based scoring engine that runs in the browser, with no API key needed",
    ],
    extraStack: ["Web Speech API", "Playwright"],
  },
  "QR-App": {
    title: "QR App",
    tagline: "User and admin management with QR generation, label printing and Excel import.",
    category: "Full-stack",
    featured: 5,
    highlights: [
      "Bulk Excel/CSV import with column mapping and a preview before insert",
      "Print-ready QR labels for every user and admin",
      "Express 5 + Mongoose API on MongoDB Atlas",
    ],
  },
  "QR-Scan": {
    title: "QR Scan",
    tagline: "Real-time QR scanner and admin dashboard, the companion to QR App.",
    category: "Full-stack",
    featured: 6,
    highlights: [
      "Decodes camera frames at 25 fps in a Web Worker so the UI stays smooth",
      "Admin analytics with time-slot filters and full scan management",
      "Anonymous scans or personal history after sign-in",
    ],
  },
  VendorBridge: {
    title: "VendorBridge",
    tagline: "Procurement ERP: vendors, RFQs, quotations, approvals, purchase orders and invoices.",
    category: "Full-stack",
    featured: 7,
  },
  "AI-Based-Crop-Recommendation": {
    title: "Crop Recommendation",
    tagline: "Recommends the most profitable crop from soil, climate and market prices.",
    category: "AI & ML",
    featured: 8,
    extraStack: ["Python", "scikit-learn", "Pandas"],
  },
  portfolio: {
    title: "This portfolio",
    tagline: "The site you’re on: case studies, live status checks and a skills globe drawn from scratch.",
    category: "Full-stack",
    extraStack: ["Node.js", "JSON database", "runs-on.dev"],
  },
  PRODIGY_DS_01: {
    title: "Distribution visualisation",
    tagline: "Bar charts and histograms of population data. Prodigy InfoTech internship, task 1.",
    category: "Data science",
    extraStack: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
  },
  PRODIGY_DS_02: {
    title: "Titanic EDA",
    tagline: "Data cleaning and exploratory analysis of the Titanic dataset. Task 2.",
    category: "Data science",
    extraStack: ["Python", "Pandas", "Matplotlib", "Seaborn"],
  },
  PRODIGY_DS_03: {
    title: "Decision tree classifier",
    tagline: "Predicts customer purchases from the UCI Bank Marketing dataset. Task 3.",
    category: "Data science",
    extraStack: ["Python", "scikit-learn", "Pandas"],
  },
  PRODIGY_DS_04: {
    title: "Social media sentiment",
    tagline: "Sentiment analysis of Twitter entity data with NLP. Task 4.",
    category: "Data science",
    extraStack: ["Python", "NLTK", "Pandas", "Seaborn"],
  },
  // Not projects: profile config, a duplicate of VendorBridge's deployment, and link data.
  AISHWARYJHAVERI: { category: "Full-stack", hidden: true },
  Billing: { category: "Full-stack", hidden: true },
  "-Billing": { category: "Full-stack", hidden: true },
  ModelsLab: { category: "Full-stack", hidden: true },
};

export const DEFAULT_CATEGORY: Category = "Full-stack";
