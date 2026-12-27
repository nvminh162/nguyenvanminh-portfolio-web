"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { useTheme } from "next-themes";
import { BookOpen, CalendarDays, Coffee, LampDesk, Laptop, Monitor, Smartphone, Volume2, VolumeX } from "lucide-react";
import { contact } from "@/data/contact";
import { toggleMusicEvent } from "@/components/header/background-music";
import SeasonalSelector from "@/components/seasonal/seasonal-selector";
import { useSeasonalTheme } from "@/components/seasonal/use-seasonal-theme";
import { Button } from "@/components/ui/button";
import type { createRoom } from "./room";
import styles from "./workspace.module.css";

const breaks = [
  "418 · I'm a teapot. Coffee is a stretch.",
  "200 OK · Coffee brewed. Bugs still pending.",
  "429 · Too many espressos. Try water.",
];

export default function Workspace() {
  const layout = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useInView(layout, { once: true, margin: "300px" });
  const visible = useInView(layout);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const { active, midnight } = useSeasonalTheme();
  const [room, setRoom] = useState<ReturnType<typeof createRoom> | null>();
  const [playing, setPlaying] = useState(false);
  const [coffee, setCoffee] = useState(-1);

  useEffect(() => {
    const audio = document.getElementById("background-music") as HTMLAudioElement;
    if (!audio) return;
    const sync = () => setPlaying(!audio.paused && !audio.error);
    sync();
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    audio.addEventListener("error", sync);
    return () => {
      audio.removeEventListener("play", sync);
      audio.removeEventListener("pause", sync);
      audio.removeEventListener("error", sync);
    };
  }, []);

  useEffect(() => {
    if (!near) return;
    let view: ReturnType<typeof createRoom>;
    let disposed = false;
    import("./room")
      .then(({ createRoom }) => {
        if (disposed) return;
        view = createRoom(canvas.current!);
        setRoom(view ?? null);
      })
      .catch(() => {
        if (!disposed) setRoom(null);
      });
    return () => {
      disposed = true;
      view?.dispose();
    };
  }, [near]);

  useEffect(() => {
    if (!room || !visible || !midnight) return;
    const root = layout.current!;
    const surface = canvas.current!;
    const targets = root.querySelectorAll<HTMLElement>("[data-object]");
    const observer = new ResizeObserver(() => {
      const points = room.draw(dark, active, midnight - 1);
      // Each object and its text shortcut share one keyboard stop.
      targets.forEach((target) => {
        const point = points.get(target.dataset.object!);
        if (!point) return;
        target.style.left = surface.offsetLeft + point.x * surface.clientWidth + "px";
        target.style.top = surface.offsetTop + point.y * surface.clientHeight + "px";
        target.style.width = Math.max(24, point.width * surface.clientWidth) + "px";
        target.style.height = Math.max(24, point.height * surface.clientHeight) + "px";
      });
      root.dataset.ready = "true";
    });
    observer.observe(root);
    observer.observe(surface);
    return () => observer.disconnect();
  }, [room, visible, active, dark, midnight]);

  const actions = [
    { id: "monitor", icon: Monitor, label: "Projects", href: "#projects" },
    { id: "laptop", icon: Laptop, label: "GitHub", href: contact.social.github },
    { id: "book", icon: BookOpen, label: "Resume", href: "#resume" },
    { id: "phone", icon: Smartphone, label: "Contact", href: "#contact" },
    {
      id: "speaker",
      icon: playing ? Volume2 : VolumeX,
      label: playing ? "Pause music" : "Play music",
      run: () => window.dispatchEvent(new Event(toggleMusicEvent)),
    },
    {
      id: "lamp",
      icon: LampDesk,
      label: !midnight ? "Desk lamp" : dark ? "Light mode" : "Dark mode",
      run: () => setTheme(dark ? "light" : "dark"),
    },
    { id: "calendar", icon: CalendarDays, label: "Season" },
    { id: "cup", icon: Coffee, label: "Coffee break", run: () => setCoffee((coffee + 1) % breaks.length) },
  ];

  return (
    <section id="workspace" aria-labelledby="workspace-title" className="relative px-4 py-16">
      <div ref={layout} className={styles.layout}>
        <div className={styles.heading}>
          <h2 id="workspace-title">My Workspace</h2>
          <p>{room === null ? "Explore my portfolio with these shortcuts." : "Choose an object to explore my desk."}</p>
        </div>
        <div className={styles.stage}>
          <canvas ref={canvas} aria-hidden="true" data-fallback={room === null} />
        </div>
        <div className={styles.actions}>
          {actions.map(({ id, icon: Icon, label, href, run }) => {
            const content = (
              <>
                <Icon size={18} aria-hidden />
                {label}
                <span className="cursor-can-hover" data-object={id} data-label={label} aria-hidden />
              </>
            );
            if (href)
              return (
                <a
                  key={id}
                  href={href}
                  className="cursor-can-hover"
                  target={id === "laptop" ? "_blank" : undefined}
                  rel={id === "laptop" ? "noreferrer" : undefined}
                >
                  {content}
                </a>
              );
            const button = (
              <Button key={id} variant="ghost" onClick={run}>
                {content}
              </Button>
            );
            return id === "calendar" ? <SeasonalSelector key={id}>{button}</SeasonalSelector> : button;
          })}
          <p role="status" className={styles.status}>
            {breaks[coffee]}
          </p>
        </div>
      </div>
    </section>
  );
}
