import type { NextConfig } from "next";
import { cvAssets } from "./src/data/assets";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: cvAssets.path,
        destination: `https://raw.githubusercontent.com/nvminh162/nguyenvanminh-cv-latex/master/public/${cvAssets.fileName}`,
      },
    ];
  },
  images: {
    localPatterns: [
      { pathname: "**", search: "" },
      { pathname: "/assets/projects/*", search: "?v=2" },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
