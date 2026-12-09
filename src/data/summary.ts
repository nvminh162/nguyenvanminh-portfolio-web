// ─────────────────────────────────────────────────────────────────────────────
// Domain: Summary
// ─────────────────────────────────────────────────────────────────────────────

import { config } from "./config";

export type SummaryCard = {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  content: string;
};

export const SUMMARY_CARDS: SummaryCard[] = [
  {
    id: "fullstack-summary",
    title: "Professional Profile",
    subtitle: config.role,
    tag: "Profile",
    content:
      "I build full-stack applications with Java and Spring Boot on the backend and React and Next.js on the frontend. My experience includes developing REST APIs, implementing authentication and authorization, and deploying Dockerized applications on AWS. I also use Orca and other AI coding tools in my development workflow.",
  },
  {
    id: "education",
    title: "Education",
    subtitle: "Industrial University of Ho Chi Minh City (IUH)",
    tag: "Sep 2022 – Mar 2027 (expected)",
    content: "Software Engineering major with a GPA of 3.2 / 4.0.",
  },
  {
    id: "research",
    title: "Research",
    subtitle: "SSRC-II’2026 · FIT IUH · Dec 2026",
    tag: "Accepted for publication",
    content:
      "HomeSpace: A Rental Platform with an AI Assistant and Electronic Contract Signing",
  },
];
