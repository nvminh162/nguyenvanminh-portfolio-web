"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import confetti from "canvas-confetti";
import { Sparkles, X } from "lucide-react";
import { Button } from "../ui/button";
import { newYearDisplay } from "./calendar";
import { selectSeason } from "./use-seasonal-theme";
import styles from "./new-year.module.css";

const wishes = [
  "May the idea you keep coming back to finally come to life.",
  "I hope you find people who make big ideas feel possible.",
  "May your work reach someone who really needed it.",
  "I hope you spend more late nights laughing than working.",
  "May you get good news you can’t wait to share.",
  "I hope you make time for the things that make time fly.",
  "May you have the courage to be a beginner again.",
  "I hope you get to say “I made this” a little more often.",
];

function GoldConfetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const fire = confetti.create(canvas, { resize: true });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number;
    function burst() {
      const mobile = canvas.clientWidth < 768;
      for (const x of [0.09, 0.91]) {
        fire({
          origin: { x, y: 0.05 + Math.random() * 0.1 },
          colors: ["#ffce54", "#fff1ae", "#c48018", "#f5b755"],
          particleCount: mobile ? 18 : 46,
          shapes: ["square", "circle"],
          spread: 360, startVelocity: mobile ? 14 : 28,
          gravity: 0.28, scalar: mobile ? 0.55 : 0.75, ticks: 240,
          disableForReducedMotion: true,
        });
      }
    }
    function sync() {
      window.clearInterval(timer);
      fire.reset();
      if (!visible || document.hidden || motion.matches) return;
      burst();
      timer = window.setInterval(burst, 3200);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
      fire.reset();
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={styles.confetti} />;
}

function Firework({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={`${styles.firework} ${className}`} viewBox="-56 -56 112 112">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`} stroke="currentColor" strokeLinecap="round">
          <path d="M0 -7V-18 M0 -22V-39 M0 -45V-47" strokeWidth="1.3" />
          <path d="M2 -12L5 -28 M6 -33L6.2 -34 M5 -14L8 -22" opacity=".7" />
          <circle cx="14" cy="-36" r=".8" />
        </g>
      ))}
      <circle r="3" fill="currentColor" />
    </svg>
  );
}

function Countdown({ midnight }: { midnight: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((midnight - now) / 1000));
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return <span className="tabular-nums">{parts.map((part) => String(part).padStart(2, "0")).join(":")}</span>;
}

export default function NewYear({ midnight }: { midnight: number }) {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  const portrait = document.getElementById("portrait-frame");
  const hero = document.getElementById("hero");
  if (!portrait || !hero) return null;
  const { year, countdown, january } = newYearDisplay(midnight - 1);

  return (
    <>
      {createPortal(<GoldConfetti key={midnight} />, hero)}
      {createPortal(
        <>
          <div aria-hidden="true" className={styles.halo} />
          <Firework className="-top-[10%] -left-[32%] w-[49%]" />
          <Firework className="top-[68%] -right-[29%] w-[41%]" />
          <p className={styles.wish}>{wish}</p>
          <div className={styles.greeting}>
            <Sparkles size={15} aria-hidden="true" />
            {countdown ? <>{year + 1} in <Countdown midnight={midnight} /></> : `${january ? "Happy New Year" : "Welcome"} ${year}`}
            <Button
              variant="ghost" size="icon" className="size-7 rounded-full hover:bg-white/15"
              aria-label="Turn off seasonal effects" title="Turn off seasonal effects"
              onClick={() => selectSeason("default")}
            >
              <X size={15} aria-hidden="true" />
            </Button>
          </div>
        </>,
        portrait
      )}
    </>
  );
}
