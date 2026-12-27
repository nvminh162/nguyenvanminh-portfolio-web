"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

function newParticle() {
  return {
    x: Math.random() - 0.5,
    y: Math.random() - 0.5,
    z: Math.random(),
    size: 0.4 + Math.random() * 0.8,
    brightness: 0.3 + Math.random() * 0.65,
    blue: Math.random() < 0.65,
  };
}

type ParticleProps = {
  className?: string;
  quantity?: number;
};

export default function Particles({ className, quantity = 30 }: ParticleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const dark = resolvedTheme === "dark";
    const blue = dark ? "#38bdf8" : "#2563eb";
    const violet = dark ? "#a78bfa" : "#7c3aed";
    let particles: ReturnType<typeof newParticle>[] = [];
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let scrollY = window.scrollY;
    let speed = 0;
    let frame = 0;

    let lastFrame = 0;
    const draw = (now = performance.now()) => {
      const elapsed = now - lastFrame;
      const fps = Math.abs(speed) > 0.04 ? 60 : 30;
      if (motion.matches && elapsed < 1000 / fps - 1) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(elapsed, 50) / 1000;
      lastFrame = now;
      // Sample actual travel so wheel, touch, keyboard and smooth scrolling agree.
      const currentY = window.scrollY;
      const target = Math.tanh((currentY - scrollY) / Math.max(1, elapsed * 1.6));
      scrollY = currentY;
      speed += (target - speed) * (1 - Math.exp(-dt / 0.1));
      const warp = Math.abs(speed);
      offsetX += (mouseX * 0.035 - offsetX) * dt * 3;
      offsetY += (mouseY * 0.035 - offsetY) * dt * 3;
      context.clearRect(0, 0, width, height);
      for (const p of particles) {
        // Project from a looping depth interval. Fade both ends before wrapping.
        p.z = (p.z + 1 - dt * (0.009 + speed * 0.675)) % 1;
        const scale = 1 / (0.32 + p.z);
        const dx = (p.x * width + offsetX) * scale;
        const dy = (p.y * height + offsetY) * scale;
        const x = width / 2 + dx;
        const y = height / 2 + dy;
        const fade = Math.min(1, p.z * 8, (1 - p.z) * 6);
        const radius = p.size * scale;
        const length = speed * Math.min(0.26, scale * 0.14);
        const tailX = x - dx * length;
        const tailY = y - dy * length;
        // An outgoing streak can still be visible after its tip leaves the screen.
        if (Math.min(x, tailX) > width || Math.max(x, tailX) < 0 ||
            Math.min(y, tailY) > height || Math.max(y, tailY) < 0) continue;

        if (warp > 0.025) {
          const trail = context.createLinearGradient(tailX, tailY, x, y);
          trail.addColorStop(0, "transparent");
          trail.addColorStop(0.65, p.blue ? blue : violet);
          trail.addColorStop(1, dark ? "#e0f2fe" : "#1e3a8a");
          context.strokeStyle = trail;
          context.lineWidth = Math.min(2.4, radius + (dark ? 0.5 : 0.9));
          context.globalAlpha = fade * p.brightness * Math.min(1, warp * 2) * (dark ? 0.8 : 1);
          context.beginPath();
          context.moveTo(tailX, tailY);
          context.lineTo(x, y);
          context.stroke();
        }
        context.globalAlpha = fade * p.brightness * ((dark ? 0.76 : 0.56) + warp * 0.24);
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      if (motion.matches) frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      scrollY = window.scrollY;
      speed = 0;
      lastFrame = performance.now();
      if (!document.hidden) draw();
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.scale(ratio, ratio);
      context.fillStyle = dark ? "white" : "#3454a1";
      const count = width < 768 ? Math.ceil(quantity / 2) : quantity;
      if (particles.length !== count) particles = Array.from({ length: count }, newParticle);
      sync();
    };

    const move = (event: MouseEvent) => {
      mouseX = event.clientX - width / 2;
      mouseY = event.clientY - height / 2;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [quantity, resolvedTheme]);

  return (
    <div
      className={cn(className, "pointer-events-none dark:bg-gradient-to-tl from-black via-zinc-600/20 to-black")}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="size-full bg-slate-100 dark:bg-transparent" />
    </div>
  );
}
