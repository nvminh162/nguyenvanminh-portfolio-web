// ─────────────────────────────────────────────────────────────────────────────
// Domain: Summary
// ─────────────────────────────────────────────────────────────────────────────

import { config } from "./config";

export type SummaryCard = {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  paragraphs: string[];
  funFact?: string[];
};

export const SUMMARY_CARDS: SummaryCard[] = [
  {
    id: "about",
    title: config.fullName,
    subtitle: "Delusional developer-founder.",
    tag: "About",
    paragraphs: [
      "I build fullstack apps using Java Spring Boot, Node.js, NestJS, React, and Next.js. I enjoy crafting fast, scalable systems with clean code and a bit of chaos. Lover of cloud tech, backend logic, and the occasional frontend polish. Exploring new stacks, optimizing old ones. Shipping projects faster than my coffee gets cold.",
      "Currently chasing bugs, dreams, and dopamine hits from passing test cases. Sometimes I tweet, sometimes I deploy at 2am.",
    ],
    funFact: [
      "If I’m not coding, I’m probably daydreaming about new projects or figuring out why the last one didn't go as planned. The path to perfection is paved with failed deploys and successful recovery. Also, I believe every great project starts with a bit of chaos—and a lot of caffeine. Let’s embrace the madness and create something amazing!",
      "Always open to collaborating on exciting projects and contributing to open-source!",
    ],
  },
  {
    id: "fullstack-summary",
    title: "Professional Profile",
    subtitle: config.role,
    tag: "Profile",
    paragraphs: [
      "I build full-stack applications with Java and Spring Boot on the backend and React and Next.js on the frontend. My experience includes developing REST APIs, implementing authentication and authorization, and deploying Dockerized applications on AWS. I also use Orca and other AI coding tools in my development workflow.",
    ],
  },
  {
    id: "education",
    title: "Education",
    subtitle: "Industrial University of Ho Chi Minh City (IUH)",
    tag: "Sep 2022 – Mar 2027 (expected)",
    paragraphs: ["Software Engineering major with a GPA of 3.2 / 4.0."],
  },
  {
    id: "research",
    title: "Research",
    subtitle: "SSRC-II’2026 · FIT IUH · Dec 2026",
    tag: "Accepted for publication",
    paragraphs: [
      "HomeSpace: A Rental Platform with an AI Assistant and Electronic Contract Signing",
    ],
  },
];
