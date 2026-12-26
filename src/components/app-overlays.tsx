"use client";

import Particles from "@/components/Particles";
import EasterEggs from "@/components/easter-eggs";
import ElasticCursor from "@/components/ui/ElasticCursor";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import SeasonalOverlays from "./seasonal/seasonal-overlays";
import ScrollToTop from "@/components/scroll-to-top";

export default function AppOverlays() {
  const isHome = usePathname() === "/";
  return (
    <>
      <Particles
        className="fixed inset-0 -z-10 animate-fade-in"
        quantity={100}
      />
      <EasterEggs />
      <ElasticCursor />
      {isHome && <Suspense fallback={null}><SeasonalOverlays /></Suspense>}
      <ScrollToTop />
    </>
  );
}
