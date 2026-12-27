"use client";

import Particles from "./effects/particles";
import EasterEggs from "./effects/easter-eggs";
import ElasticCursor from "./effects/elastic-cursor";
import { usePathname } from "next/navigation";
import SeasonalOverlays from "./seasonal/seasonal-overlays";
import ScrollToTop from "@/components/scroll-to-top";

export default function AppOverlays() {
  const isHome = usePathname() === "/";
  return (
    <>
      <Particles
        className="fixed inset-0 -z-10 animate-fade-in"
        quantity={180}
      />
      <EasterEggs />
      <ElasticCursor />
      {isHome && <SeasonalOverlays />}
      <ScrollToTop />
    </>
  );
}
