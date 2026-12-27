// ─────────────────────────────────────────────────────────────────────────────
// Theme-aware static asset paths.
// The CV path is proxied by next.config.ts.
// ─────────────────────────────────────────────────────────────────────────────

import type { Season } from "../components/seasonal/config";

export function portraitPath(theme: Season["id"] | "default") {
  return `/assets/avatars/${theme}.webp`;
}

// Vector outline of the NVM mark in public/logo, in a 216 × 98 viewBox.
export const logoPath = [
  "M0 80V0H3L68 64V46L79 64V80H68L11 23V80Z",
  "M48 0H83L107 39L131 0H139L174 41L211 0H215V80H204V23L174 57L136 13L107 60L77 11H67L107 77L138 26L146 34L107 97Z",
  "M137 80V63L148 45V80Z",
].join(" ");

const cvFileName = "NguyenVanMinh_FullStack_CV.pdf";

export const cvAssets = {
  path: `/cv/${cvFileName}`,
  fileName: cvFileName,
} as const;
