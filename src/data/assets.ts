// ─────────────────────────────────────────────────────────────────────────────
// Theme-aware static asset paths.
// The CV path is proxied by next.config.ts.
// ─────────────────────────────────────────────────────────────────────────────

export const logoAssets = {
  dark:  "/logo/nguyenvanminh-logo-only-dark.png",
  light: "/logo/nguyenvanminh-logo-only-light.png",
} as const;

const cvFileName = "NguyenVanMinh_FullStack_CV.pdf";

export const cvAssets = {
  path: `/cv/${cvFileName}`,
  fileName: cvFileName,
} as const;
