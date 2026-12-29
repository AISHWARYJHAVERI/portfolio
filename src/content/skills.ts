import {
  siAngular, siCloudflareworkers, siDotnet, siExpress, siFirebase, siFlask, siGit, siGooglegemini, siJavascript, siMongodb,
  siNodedotjs, siNumpy, siOpencv, siPandas, siPostgresql, siPython, siPytorch, siReact, siScikitlearn, siSupabase,
  siTailwindcss, siTensorflow, siTypescript, siVite, type SimpleIcon,
} from "simple-icons";

export const SKILL_GROUPS = ["AI & ML", "Frontend", "Backend", "Data & cloud"] as const;
export type SkillGroup = (typeof SKILL_GROUPS)[number];

export type Skill = {
  name: string;
  group: SkillGroup;
  icon: SimpleIcon;
  /** Other names the same technology has in a project's stack. */
  also?: string[];
  /** Where it was used when no listed project shows it. */
  from?: string;
};

/** The technologies on the globe. */
export const skills: Skill[] = [
  { name: "Python", group: "AI & ML", icon: siPython },
  { name: "PyTorch", group: "AI & ML", icon: siPytorch, from: "AI/ML work and coursework" },
  { name: "TensorFlow", group: "AI & ML", icon: siTensorflow, from: "AI/ML work and coursework" },
  { name: "OpenCV", group: "AI & ML", icon: siOpencv, from: "AI Advertisement Content Optimiser" },
  { name: "scikit-learn", group: "AI & ML", icon: siScikitlearn },
  { name: "Pandas", group: "AI & ML", icon: siPandas },
  { name: "NumPy", group: "AI & ML", icon: siNumpy },
  { name: "Gemini", group: "AI & ML", icon: siGooglegemini },
  { name: "React", group: "Frontend", icon: siReact, also: ["React Native"] },
  { name: "TypeScript", group: "Frontend", icon: siTypescript },
  { name: "JavaScript", group: "Frontend", icon: siJavascript },
  { name: "Tailwind CSS", group: "Frontend", icon: siTailwindcss },
  { name: "Vite", group: "Frontend", icon: siVite },
  { name: "Angular", group: "Frontend", icon: siAngular, from: ".NET internship at TatvaSoft" },
  { name: "Node.js", group: "Backend", icon: siNodedotjs, also: ["Express"] },
  { name: "Express", group: "Backend", icon: siExpress },
  { name: "ASP.NET Core", group: "Backend", icon: siDotnet, from: ".NET internship at TatvaSoft" },
  { name: "Flask", group: "Backend", icon: siFlask, from: "Coursework" },
  { name: "Firebase", group: "Data & cloud", icon: siFirebase, also: ["Firestore"] },
  { name: "Supabase", group: "Data & cloud", icon: siSupabase },
  { name: "PostgreSQL", group: "Data & cloud", icon: siPostgresql, also: ["Supabase"] },
  { name: "MongoDB", group: "Data & cloud", icon: siMongodb },
  { name: "Cloudflare Workers", group: "Data & cloud", icon: siCloudflareworkers },
  { name: "Git", group: "Data & cloud", icon: siGit, from: "Every project here" },
];
