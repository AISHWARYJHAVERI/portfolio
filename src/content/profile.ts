/**
 * Your personal details. This is the only file you need to edit by hand.
 * Leave a contact field empty ("") and its button is hidden.
 */
export type Theme = "desert" | "harbor";

export const profile = {
  /** "desert": sand, olive drab and signal yellow. "harbor": the original dark slate, kept as a fallback. */
  theme: "desert" as Theme,
  name: "Aishwary Jhaveri",
  title: "Junior AI Engineer | AI/ML Developer",
  githubUser: "AISHWARYJHAVERI",
  intro:
    "I'm a Junior AI Engineer focused on building practical AI/ML systems and full-stack applications. My work spans computer vision, generative AI, predictive modelling and product development, alongside projects in web platforms, automation and data-driven tools.",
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
