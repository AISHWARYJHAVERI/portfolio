/**
 * Your personal details. This is the only file you need to edit by hand.
 * Leave a contact field empty ("") and its button is hidden.
 */
export type Theme = "desert" | "harbor";

export const profile = {
  /** "desert": sand, olive drab and signal yellow. "harbor": the original dark slate, kept as a fallback. */
  theme: "desert" as Theme,
  name: "Aishwary Jhaveri",
  title: "AI/ML & Full-Stack Developer",
  githubUser: "AISHWARYJHAVERI",
  intro:
    "I design, build and launch AI-powered products: an app that prices anything from a photo, inspection software for a factory floor, a workspace that runs whole events. You can open and try most of them yourself.",
  /** The live address, with no slash at the end. Link previews need it. */
  siteUrl: "https://aishwaryjhaveri-portfolio.runs-on.dev",
  location: "India",
  contact: {
    email: "aishwaryzaveri@gmail.com",
    linkedin: "https://www.linkedin.com/in/aishwary-jhaveri/",
    github: "https://github.com/AISHWARYJHAVERI",
    // Shown only when the file exists in public/.
    resume: "/resume.pdf",
  },
};
