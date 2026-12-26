// ─────────────────────────────────────────────────────────────────────────────
// Domain: Projects
// ─────────────────────────────────────────────────────────────────────────────

export type ProjectCategory =
  | "web"
  | "mobile"
  | "desktop"
  | "fullstack"
  | "other";

export type ProjectStatus = "completed" | "in-progress" | "archived";

export type Project = {
  id: string;
  name: string;
  /** Filename in /public/assets/projects/ */
  imageFile: string;
  description: string;
  role?: string;
  period?: string;
  /** CSS gradient stop colours [from, to] */
  gradient: [string, string];
  url: string;
  websiteUrl?: string;
  techIds: string[];
  category: ProjectCategory;
  status: ProjectStatus;
};

export const PROJECTS: Project[] = [
  {
    id: "homespace",
    name: "HomeSpace",
    imageFile: "homespace.jpg",
    description:
      "Graduation capstone for finding and renting homes, with a RAG-powered assistant, real-time chat, and blockchain verification for signed rental contracts.",
    role: "Team Lead & Full-Stack Developer",
    period: "Aug – Dec 2026",
    gradient: ["#10253f", "#19335e"],
    url: "https://github.com/orgs/homespace-platform/repositories",
    websiteUrl: "https://www.homespace.id.vn/",
    techIds: [
      "java", "spring-boot", "typescript", "nextjs", "react", "react-native",
      "fastapi", "solidity", "ethereum", "postgresql", "mongodb", "keycloak",
      "kafka", "fcm", "docker",
    ],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "portfolio",
    name: "Nguyen Van Minh Portfolio",
    imageFile: "portfolio.jpg",
    description: "Personal portfolio website with 3-D animations and interactive sections.",
    gradient: ["#6142ff", "#8c3a61"],
    url: "https://github.com/nvminh162/nguyenvanminh-portfolio-web",
    techIds: ["typescript", "nextjs", "tailwindcss", "framer-motion", "gsap"],
    category: "web",
    status: "completed",
  },
  {
    id: "aurora",
    name: "Aurora Hotel Management System",
    imageFile: "aurora.jpg",
    description: "(Web) Hotel management system for Aurora Hotel.",
    gradient: ["#f9be62", "#9f433e"],
    url: "https://github.com/nvminh162/aurora-hotel-management-system",
    techIds: ["javascript", "react", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "chatly",
    name: "Chatly Social Media",
    imageFile: "chatly.jpg",
    description: "(Web + Mobile) Social media platform for Chatly.",
    gradient: ["#00a3ff", "#1446fe"],
    url: "https://github.com/nvminh162/chatly-social-platform",
    techIds: ["typescript", "nextjs", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "nexatech",
    name: "Nexatech E-Commerce",
    imageFile: "nexatech.jpg",
    description: "(Microservices) E-Commerce platform for Nexatech.",
    gradient: ["#0a0604", "#34260d"],
    url: "https://gitlab.com/software-architecture264301",
    techIds: ["typescript", "nextjs", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "zolara",
    name: "Zolara Chat Platform",
    imageFile: "zolara.jpg",
    description: "(Mobile) Cross-platform chat application.",
    gradient: ["#01e08b", "#1e1e21"],
    url: "https://github.com/nvminh162/zolara-chat-platform",
    techIds: ["typescript", "react", "tailwindcss", "redux", "expo"],
    category: "mobile",
    status: "completed",
  },
  {
    id: "shopeefood",
    name: "Shopeefood – Mobile UI",
    imageFile: "shopeefood.jpg",
    description: "(Mobile) React Native UI clone for Shopeefood.",
    gradient: ["#281f0f", "#fcba00"],
    url: "https://github.com/nvminh162/shopeefood-app",
    techIds: ["javascript", "react", "framer-motion"],
    category: "mobile",
    status: "completed",
  },
  {
    id: "huongbien1",
    name: "Huong Bien 1",
    imageFile: "huongbien.jpg",
    description: "(Desktop JavaFX) Restaurant management — Single Server.",
    gradient: ["#7b4f22", "#060606"],
    url: "https://github.com/NguyenNguyen0/HuongBien",
    techIds: ["javascript", "react", "tailwindcss"],
    category: "desktop",
    status: "completed",
  },
  {
    id: "huongbien2",
    name: "Huong Bien 2",
    imageFile: "huongbien.jpg",
    description: "(Desktop JavaFX) Restaurant management — Distributed Client-Server.",
    gradient: ["#fd7602", "#242220"],
    url: "https://github.com/NguyenNguyen0/HuongBien2",
    techIds: ["javascript", "react", "tailwindcss"],
    category: "desktop",
    status: "completed",
  },
];
