// ─────────────────────────────────────────────────────────────────────────────
// Theme-aware static asset paths.
// All paths are relative to /public.
// ─────────────────────────────────────────────────────────────────────────────

export const logoAssets = {
  dark:  "/logo/nguyenvanminh-logo-only-dark.png",
  light: "/logo/nguyenvanminh-logo-only-light.png",
} as const;

export const portraitAssets = {
  dark:  "/avatars/nvminh162-dark.png",
  light: "/avatars/nvminh162-light.png",
} as const;

const cvFileName = "NguyenVanMinh_FullStack_CV.pdf";

export const cvAssets = {
  path: `/cv/${cvFileName}`,
  fileName: cvFileName,
} as const;
