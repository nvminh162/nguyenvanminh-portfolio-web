"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gamepad2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSeasonalTheme } from "@/components/seasonal/use-seasonal-theme";
import { portraitPath } from "@/data/assets";
import { createWorld, places, type Place } from "./world";
import styles from "./world.module.css";

export default function DeveloperMode({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<HTMLCanvasElement | null>(null);
  const world = useRef<ReturnType<typeof createWorld>>(null);
  const [near, setNear] = useState<Place>();
  const [fallback, setFallback] = useState(false);
  const { active } = useSeasonalTheme();

  useEffect(() => {
    if (!view) return;
    const unavailable = () => setFallback(true);
    view.addEventListener("webglcontextlost", unavailable);
    world.current = createWorld(view, setNear);
    if (!world.current) unavailable();
    return () => {
      view.removeEventListener("webglcontextlost", unavailable);
      world.current?.dispose();
    };
  }, [view]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        data-lenis-prevent
        className={styles.panel}
        onMouseDown={event => event.stopPropagation()}
      >
        <header>
          <Gamepad2 aria-hidden />
          <div>
            <span>Developer mode</span>
            <DialogTitle>Minh’s Island</DialogTitle>
          </div>
        </header>
        <div className={styles.map} data-fallback={fallback}>
          <canvas ref={setView} role="img" aria-label="Island with a robot on the central path" hidden={fallback} />
          {places.map(place => (
            <button
              key={place.label}
              type="button"
              aria-pressed={near === place}
              style={{ left: place.left, top: place.top }}
              onClick={() => fallback ? setNear(place) : world.current?.walkTo(place.x, place.z)}
            >
              {!place.href && <Image src={portraitPath(active)} unoptimized width={96} height={96} alt="" />}
              {place.label}
            </button>
          ))}
        </div>
        <footer>
          <DialogDescription>
            {fallback ? "Choose a destination." : "Tap a destination or move with WASD or arrow keys."}
          </DialogDescription>
          <div aria-live="polite">
            {near?.href ? (
              <a href={near.href} onClick={onClose}>{near.action} <ArrowUpRight size={17} /></a>
            ) : near ? near.action : fallback ? "Select Minh to say hi!" : "You’re the little robot. Come say hi!"}
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
