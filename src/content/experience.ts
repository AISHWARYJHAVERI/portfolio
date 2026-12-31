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
  /** Exact length from the certificate or letter, when counting whole months would overstate it. */
  length?: string;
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
    title: "Data Science & Analytics Intern",
    company: "Zidio Development",
    location: "Bengaluru, Karnataka",
    start: "2025-06",
    end: "2025-09",
    length: "3 mo",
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
    length: "15 days",
    points: [
      "Built full-stack web modules with ASP.NET Core Web APIs and Angular clients",
      "Designed SQL Server schemas, wrote relational queries and integrated authenticated REST endpoints",
    ],
    skills: ["ASP.NET Core", "Angular", "C#", "SQL Server"],
  },
];

export type ShortInternship = {
  field: string;
  title: string;
  company: string;
  when: string;
  /** One line on the field. Name specific work only when there are task files to back it up. */
  detail: string;
  /** True only when there is a completion certificate, not just an offer letter. */
  certificate?: boolean;
};

/** Short training internships. Dates come from the certificates and offer letters. Newest first. */
export const shortInternships: ShortInternship[] = [
  {
    field: "Data science and machine learning",
    title: "Data Associate",
    company: "Infotact Solutions",
    when: "Aug to Oct 2025",
    detail: "Worked remotely in data science and machine learning: preparing data, exploring it and building models.",
  },
  {
    field: "Machine learning",
    title: "Machine Learning Intern",
    company: "Coding Samurai",
    when: "Jul to Aug 2025",
    detail: "Worked in machine learning on hands-on projects during a four-week programme.",
  },
  {
    field: "Machine learning",
    title: "Machine Learning Intern",
    company: "Codveda Technologies",
    when: "Jul 2025",
    detail: "Worked in machine learning, covering data analysis, model development and tuning.",
  },
  {
    field: "Business intelligence",
    title: "Power BI Intern",
    company: "Cognifyz Technologies",
    when: "Jun to Jul 2025",
    detail: "Worked in data visualisation, building Power BI dashboards from survey data on how people save and invest.",
    certificate: true,
  },
  {
    field: "Data analysis",
    title: "Data Analysis Intern",
    company: "SaiKet Systems",
    when: "Jun to Jul 2025",
    detail: "Worked in customer analytics: cleaned telecom data, charted why customers leave and trained a scikit-learn model to predict it.",
  },
  {
    field: "Python programming",
    title: "Python Programming Intern",
    company: "Oasis Infobyte",
    when: "Jun 2025",
    detail: "Worked in Python programming, learning through hands-on tasks in a one-month programme.",
  },
  {
    field: "Data science",
    title: "Data Science Intern",
    company: "Prodigy InfoTech",
    when: "May to Jun 2025",
    detail: "Worked in data science, cleaning and charting population, Titanic and tweet sentiment data in Python.",
    certificate: true,
  },
  {
    field: "Data science and machine learning",
    title: "Data Science & ML Intern",
    company: "BrainyBeam Info-Tech",
    when: "May to Jun 2025",
    detail: "Worked in data preparation and charting: scaled sales data with scikit-learn, flattened nested JSON with Pandas and built Matplotlib charts.",
    certificate: true,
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
