/**
 * Work history, education and awards, taken from the resume.
 * GitHub can't supply these, so they live here. Newest role first.
 */
export type Role = {
  title: string;
  company: string;
  location: string;
  start: string; // "2026-02"
  end: string | null; // null = current
  points: string[];
  skills: string[];
};

export const roles: Role[] = [
  {
    title: "Junior AI Engineer",
    company: "Ellynt AI",
    location: "Ahmedabad, Gujarat",
    start: "2026-10", // joined 1 October
    end: null,
    // Company work is confidential, so add only what Ellynt AI agrees can be public.
    points: [],
    skills: [],
  },
  {
    title: "AI/ML Developer Intern",
    company: "ModelsLab",
    location: "Gandhinagar, Gujarat",
    start: "2026-02",
    end: "2026-10", // left 3 October
    points: [
      "Worked with the development and research teams on AI and machine learning projects for real-world applications",
      "Built, evaluated and deployed machine learning workflows for computer vision and generative AI",
      "Integrated models with production applications and APIs",
    ],
    skills: ["Computer Vision", "Generative AI", "Model Deployment", "REST APIs"],
  },
  {
    title: "Data Science Intern",
    company: "Zidio Development",
    location: "Bengaluru, Karnataka",
    start: "2025-06",
    end: "2025-09",
    points: [
      "Built data ingestion and preprocessing workflows with Pandas and NumPy",
      "Trained predictive classification models in scikit-learn with cross-validation and feature scaling",
      "Visualised feature importance, model performance and evaluation metrics with Matplotlib and Seaborn",
    ],
    skills: ["Pandas", "NumPy", "scikit-learn", "Matplotlib", "Seaborn"],
  },
  {
    title: ".NET Developer Intern",
    company: "TatvaSoft",
    location: "Ahmedabad, Gujarat",
    start: "2025-05",
    end: "2025-06",
    points: [
      "Built full-stack web modules with ASP.NET Core Web APIs and Angular clients",
      "Designed SQL Server schemas, wrote relational queries and integrated authenticated REST endpoints",
    ],
    skills: ["ASP.NET Core", "Angular", "C#", "SQL Server"],
  },
];

export const education = {
  school: "LDRP-ITR",
  location: "Gandhinagar, Gujarat",
  degree: "Bachelor of Engineering in Computer Engineering",
  years: "2022 – 2026",
};

export const awards = [
  { title: "1st prize, AI Human Collaboration Challenge", by: "College IEEE" },
  { title: "1st prize, Folk Orchestra", by: "University Youth Festival" },
];

/** Projects from the resume that have no public GitHub repository. */
export const offGithubProjects = [
  {
    title: "AI Advertisement Content Optimiser",
    summary:
      "Scores ad creatives across text, images and video to predict engagement, using NLP embeddings and CNN-based vision with OpenCV. Its recommendations predicted up to 25% higher engagement.",
    stack: ["Python", "NLP", "OpenCV", "CNN"],
  },
];

/** Skills from internships and coursework that don't show up in GitHub dependencies. */
export const resumeSkills = [
  "C#", "C++", "C", "Java", "SQL", "ASP.NET Core", "Angular", "Flask", "SQL Server",
  "PyTorch", "TensorFlow", "OpenCV", "NLP", "Computer Vision", "Power BI", "DAX", "Power Query",
];
