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

export const appleLogoPath = "M12.1 5.6C11.8 3.2 14.1.3 16.9 0c.3 2.6-2.2 5.7-4.8 5.6ZM20.9 8.2c-4 2.3-3.8 8 .7 9.7-1 2.5-3.2 6-5.3 6-1.6 0-2.4-1-4.3-1-1.7 0-2.8 1-4.1 1C5.1 23.9 2 17.5 2 13c0-4 2.5-7 6-7 1.5 0 3.1 1.1 4.1 1.1s2.9-1.3 4.8-1.2c1.5 0 3 .8 4 2.3Z";

const cvFileName = "NguyenVanMinh_FullStack_CV.pdf";

export const cvAssets = {
  path: `/cv/${cvFileName}`,
  fileName: cvFileName,
} as const;
