/**
 * Your personal details. This is the only file you need to edit by hand.
 * Leave a contact field empty ("") and its button is hidden.
 */
export type Theme = "desert" | "harbor";

export const profile = {
  /** "desert": sand, olive drab and signal yellow. "harbor": the original dark slate, kept as a fallback. */
  theme: "desert" as Theme,
  name: "Aishwary Jhaveri",
  title: "AI-First Full-Stack & ML Developer",
  githubUser: "AISHWARYJHAVERI",
  intro:
    "I build web and mobile products that put AI to work: photo-to-price shopping, factory QC on tablets, event CRMs and QR workflows. Every one ships to a real URL, and this page checks that each of them is still up.",
  location: "India",
  contact: {
    email: "aishwaryzaveri@gmail.com",
    linkedin: "https://www.linkedin.com/in/aishwary-jhaveri/",
    github: "https://github.com/AISHWARYJHAVERI",
    // Shown only when the file exists in public/.
    resume: "/resume.pdf",
  },
};
