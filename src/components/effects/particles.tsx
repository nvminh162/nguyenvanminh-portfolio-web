"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

function newParticle(width: number, height: number) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    offsetX: 0,
    offsetY: 0,
    size: Math.floor(Math.random() * 2) + 0.1,
    alpha: 0,
    brightness: Math.random() * 0.6 + 0.1,
    dx: Math.random() * 0.5 - 0.25,
    dy: Math.random() * 0.5 - 0.25,
    magnetism: 0.1 + Math.random() * 4,
  };
}

type ParticleProps = {
  className?: string;
  quantity?: number;
};

export default function Particles({ className, quantity = 30 }: ParticleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let particles: ReturnType<typeof newParticle>[] = [];
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let frame = 0;

    let lastFrame = 0;
    const draw = (now = performance.now()) => {
      // Cap canvas work on fast displays without tying drift speed to refresh rate.
      const elapsed = now - lastFrame;
      if (motion.matches && elapsed < 1000 / 30 - 1) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const step = Math.min(elapsed, 50) / (1000 / 60);
      lastFrame = now;
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.dx * step;
        p.y += p.dy * step;
        p.offsetX += (mouseX * p.magnetism / 50 - p.offsetX) * step / 50;
        p.offsetY += (mouseY * p.magnetism / 50 - p.offsetY) * step / 50;

        const x = p.x + p.offsetX;
        const y = p.y + p.offsetY;
        const edge = Math.min(x, width - x, y, height - y) - p.size;
        if (edge < -2 * p.size) {
          particles[i] = newParticle(width, height);
          continue;
        }
        // Fade near the edges to hide the point where particles recycle.
        p.alpha = motion.matches ? Math.min(p.brightness, p.alpha + 0.02 * step) : p.brightness;
        context.globalAlpha = p.alpha * Math.max(0, Math.min(1, edge / 20));
        context.beginPath();
        context.arc(x, y, p.size, 0, Math.PI * 2);
        context.fill();
      }
      if (motion.matches) frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) draw();
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.scale(ratio, ratio);
      context.fillStyle = "white";
      particles = Array.from({ length: width < 768 ? Math.ceil(quantity / 2) : quantity }, () => newParticle(width, height));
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
  }, [quantity]);

  return (
    <div
      className={cn(className, "dark:bg-gradient-to-tl from-black via-zinc-600/20 to-black")}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="size-full" />
    </div>
  );
}
