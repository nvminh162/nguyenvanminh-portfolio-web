// ─────────────────────────────────────────────────────────────────────────────
// Site-level config — SEO metadata + identity.
// Contact info (email, phone, socials) lives in src/data/contact.tsx.
// ─────────────────────────────────────────────────────────────────────────────

import { portraitPath } from "./assets";

const config = {
  // ── SEO ───────────────────────────────────────────────────────────────────
  fullName: "Nguyen Van Minh",
  get title() {
    return `${this.fullName} – Full-Stack Developer | ${this.username}`;
  },
  description: {
    long: "Nguyen Van Minh is a fresher full-stack developer working with Java, Spring Boot, React, and Next.js. Explore HomeSpace, a rental platform with an AI assistant and electronic contracts.",
    short:
      "Portfolio of Nguyen Van Minh, a fresher full-stack developer working with Spring Boot and Next.js.",
  },

  // ── Identity ──────────────────────────────────────────────────────────────
  /** Display name shown in the header and metadata */
  author: "Van Minh",
  role: "Fresher Full-Stack Developer",
  /** Short handle shown in the header brand */
  username: "@nvminh162",
  /** Used by GitHubFollowersButton in the header */
  githubUsername: "nvminh162",
  /** Canonical site URL */
  site: "https://nvminh162.id.vn",

  get portrait() {
    return this.site + portraitPath("default");
  },
  get ogImg() {
    return this.site + "/assets/seo/og-image.png";
  },
};

export { config };
