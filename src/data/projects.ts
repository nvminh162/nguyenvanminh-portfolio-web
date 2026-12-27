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
  shortDescription: string;
  /** CSS gradient stop colours [from, to] */
  gradient: [string, string];
  url: string;
  techIds: string[];
  category: ProjectCategory;
  status: ProjectStatus;
};

export const PROJECTS: Project[] = [
  {
    id: "homespace",
    name: "HomeSpace",
    imageFile: "homespace.jpg",
    description: "AI and Blockchain-Integrated Property Rental Platform",
    shortDescription: "AI Rental Search & Leases",
    gradient: ["#10253f", "#19335e"],
    url: "https://github.com/orgs/homespace-platform/repositories",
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
    name: "Portfolio",
    imageFile: "portfolio.jpg",
    description: "Interactive Developer Portfolio",
    shortDescription: "Developer Portfolio",
    gradient: ["#6142ff", "#8c3a61"],
    url: "https://github.com/nvminh162/nguyenvanminh-portfolio-web",
    techIds: ["typescript", "nextjs", "tailwindcss", "framer-motion", "gsap"],
    category: "web",
    status: "completed",
  },
  {
    id: "aurora",
    name: "Aurora",
    imageFile: "aurora.jpg",
    description: "Hotel Booking and Management System",
    shortDescription: "Hotel Management",
    gradient: ["#f9be62", "#9f433e"],
    url: "https://github.com/nvminh162/aurora-hotel-management-system",
    techIds: ["javascript", "react", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "chatly",
    name: "Chatly",
    imageFile: "chatly-social-platform.webp",
    description: "Real-Time Messaging and Social Networking",
    shortDescription: "Chat & Social Feeds",
    gradient: ["#00a3ff", "#1446fe"],
    url: "https://github.com/nvminh162/chatly-social-platform",
    techIds: ["typescript", "nextjs", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "nexatech",
    name: "NexaTech",
    imageFile: "nexatech-ecommerce.webp",
    description: "Microservices-Based E-Commerce Platform",
    shortDescription: "E-Commerce Platform",
    gradient: ["#0a0604", "#34260d"],
    url: "https://gitlab.com/software-architecture264301",
    techIds: ["typescript", "nextjs", "tailwindcss", "redux", "tanstack"],
    category: "fullstack",
    status: "completed",
  },
  {
    id: "zolara",
    name: "Zolara",
    imageFile: "zolara.jpg",
    description: "Cross-Platform Chat and Group Messaging",
    shortDescription: "Group Messaging",
    gradient: ["#01e08b", "#1e1e21"],
    url: "https://github.com/nvminh162/zolara-chat-platform",
    techIds: ["typescript", "react", "nestjs", "tailwindcss", "redux", "expo"],
    category: "mobile",
    status: "completed",
  },
  {
    id: "shopeefood",
    name: "ShopeeFood",
    imageFile: "shopeefood.jpg",
    description: "Mobile Food Ordering App",
    shortDescription: "Food Ordering App",
    gradient: ["#281f0f", "#fcba00"],
    url: "https://github.com/nvminh162/shopeefood-app",
    techIds: ["javascript", "react", "nestjs", "framer-motion"],
    category: "mobile",
    status: "completed",
  },
  {
    id: "huongbien1",
    name: "Huong Bien 1",
    imageFile: "huongbien.jpg",
    description: "Restaurant Reservations and Billing",
    shortDescription: "Reservations & Billing",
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
    description: "Client-Server Restaurant Management System",
    shortDescription: "Restaurant Management",
    gradient: ["#fd7602", "#242220"],
    url: "https://github.com/NguyenNguyen0/HuongBien2",
    techIds: ["javascript", "react", "tailwindcss"],
    category: "desktop",
    status: "completed",
  },
];
