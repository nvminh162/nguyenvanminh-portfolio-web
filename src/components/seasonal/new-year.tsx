"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import confetti from "canvas-confetti";
import { Sparkles, X } from "lucide-react";
import { Button } from "../ui/button";
import { newYearDisplay } from "./calendar";
import { selectSeason } from "./use-seasonal-theme";
import styles from "./new-year.module.css";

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
      for (const x of [0.08, 0.92]) {
        fire({
          origin: { x, y: 0.12 + Math.random() * 0.13 },
          colors: ["#ffce54", "#fff1ae", "#e09924", "#ffc277"],
          particleCount: mobile ? 12 : 35,
          shapes: ["square", "circle", "star"],
          spread: 360, startVelocity: mobile ? 12 : 23,
          gravity: 0.35, scalar: mobile ? 0.6 : 0.85, ticks: 230,
          disableForReducedMotion: true,
        });
      }
    }
    function sync() {
      window.clearInterval(timer);
      fire.reset();
      if (!visible || document.hidden || motion.matches) return;
      burst();
      timer = window.setInterval(burst, 4800);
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
    <svg aria-hidden="true" className={`${styles.firework} ${className}`} viewBox="-52 -52 104 104">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`} stroke="currentColor" strokeLinecap="round">
          <path d="M0 -12V-34 M0 -42V-44" strokeWidth="2" />
          <path d="M4 -15L7 -26 M9 -34L9.5 -36" strokeWidth="1.4" opacity=".7" />
        </g>
      ))}
      <path fill="currentColor" d="M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z" />
    </svg>
  );
}

function YearGlasses({ year }: { year: number }) {
  return (
    <svg aria-hidden="true" className={styles.glasses} viewBox="0 0 120 44">
      <defs>
        <linearGradient id="gold-frame" x2="0" y2="1">
          <stop stopColor="#fff7be" />
          <stop offset=".5" stopColor="#ffd256" />
          <stop offset="1" stopColor="#bd6505" />
        </linearGradient>
      </defs>
      <path d="M4 16H116" stroke="#a8630d" strokeWidth="7" />
      <path d="M4 15H116" stroke="#ffdc60" strokeWidth="4" />
      {[36, 84].map((x, i) => (
        <g key={x}>
          <rect x={x - 21} y="5" width="42" height="34" rx="15" fill="#171529" stroke="url(#gold-frame)" strokeWidth="4" />
          <text x={x} y="30" textAnchor="middle" fontSize="22" fill="#ffdc64">{String(year).slice(i * 2, i * 2 + 2)}</text>
        </g>
      ))}
      <path fill="white" d="M22 0L24 8L32 10L24 12L22 20L20 12L12 10L20 8Z" />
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
          <Firework className="top-[4%] -left-[19%] w-[29%]" />
          <Firework className="-top-[13%] -right-[15%] w-[38%]" />
          <YearGlasses year={year} />
          <div className={styles.greeting}>
            <Sparkles size={15} aria-hidden="true" />
            {countdown ? <>{year} in <Countdown midnight={midnight} /></> : `${january ? "Happy New Year" : "Welcome"} ${year}`}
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
