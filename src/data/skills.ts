// ─────────────────────────────────────────────────────────────────────────────
// Domain: Skills
// ─────────────────────────────────────────────────────────────────────────────

export type SkillItem = {
  label: string;
  value: string;
};

export type SkillGroup = {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  items: SkillItem[];
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "technical-skills",
    title: "Technical Skills",
    subtitle: "Languages, frameworks, databases, cloud, and AI coding tools",
    tag: "Technical",
    items: [
      {
        label: "Languages",
        value: "Java, JavaScript, TypeScript, Python, SQL",
      },
      {
        label: "Frontend Development",
        value:
          "React.js, Next.js, React Native, Redux Toolkit, Zustand, TanStack Query, HTML5, CSS3, Tailwind CSS",
      },
      {
        label: "Backend Development",
        value:
          "Spring Boot, FastAPI, NestJS, Spring MVC, Spring Security, Spring Data JPA, WebSocket, Hibernate",
      },
      {
        label: "Databases",
        value: "MySQL, MariaDB, PostgreSQL, MongoDB, Redis",
      },
      {
        label: "DevOps & Cloud",
        value: "Docker, Git, GitHub, GitLab, GitHub Actions, AWS",
      },
      {
        label: "AI-Assisted Development",
        value: "Orca, Claude Code, OpenAI Codex, Google Antigravity",
      },
    ],
  },
  {
    id: "professional-skills",
    title: "Professional Skills",
    subtitle: "Collaboration, problem solving, and technical English",
    tag: "Professional",
    items: [
      {
        label: "Collaboration",
        value: "Teamwork, communication, and Agile/Scrum collaboration",
      },
      {
        label: "Problem Solving",
        value:
          "Analytical thinking, testing, debugging, troubleshooting, and code quality improvement",
      },
      {
        label: "English",
        value: "Reading technical documentation",
      },
    ],
  },
];
