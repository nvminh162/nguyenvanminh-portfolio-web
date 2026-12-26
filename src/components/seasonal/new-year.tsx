"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Sparkles } from "lucide-react";
import { newYearDisplay } from "./calendar";
import Celebration, { Firework } from "./celebration";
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
    let timer: number;
    function burst() {
      const mobile = canvas.clientWidth < 768;
      for (const x of [0.09, 0.91]) {
        fire({
          origin: { x, y: Math.random() * 0.16 },
          colors: ["#ffce54", "#fff1ae", "#c48018", "#f5b755"],
          particleCount: mobile ? 16 : 40,
          shapes: ["square", "circle"],
          angle: 270, spread: 150, startVelocity: mobile ? 9 : 20,
          gravity: canvas.clientHeight / 1050, scalar: mobile ? 0.55 : 0.8, ticks: 360,
          disableForReducedMotion: true,
        });
      }
    }
    function sync() {
      window.clearInterval(timer);
      fire.reset();
      if (document.hidden || motion.matches) return;
      burst();
      timer = window.setInterval(burst, 2100);
    }
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
      fire.reset();
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={styles.confetti} />;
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
  const { year, countdown, january } = newYearDisplay(midnight - 1);
  return (
    <Celebration
      className={styles.scene}
      scene={<GoldConfetti key={midnight} />}
      fireworks
      wish={wish}
      greeting={
        <>
          <Sparkles size={15} aria-hidden="true" />
          {countdown ? <>{year + 1} in <Countdown midnight={midnight} /></> : `${january ? "Happy New Year" : "Welcome"} ${year}`}
        </>
      }
    >
      <Firework className="-top-[10%] -left-[32%] w-[49%]" />
      <Firework className="top-[68%] -right-[29%] w-[41%]" />
    </Celebration>
  );
}
