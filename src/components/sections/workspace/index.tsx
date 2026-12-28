"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView } from "motion/react";
import { useTheme } from "next-themes";
import {
  BookOpen,
  CalendarDays,
  Coffee,
  Clapperboard,
  Square,
  Heart,
  PawPrint,
  LampDesk,
  Laptop,
  Monitor,
  Smartphone,
  Volume2,
  VolumeX,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Scan,
  MoveHorizontal,
  Footprints,
  Armchair,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { contact } from "@/data/contact";
import { toggleMusicEvent } from "@/components/header/background-music";
import SeasonalSelector from "@/components/seasonal/seasonal-selector";
import { useSeasonalTheme } from "@/components/seasonal/use-seasonal-theme";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { createRoom } from "./room";
import type { Device } from "./orbit-view";
import type { Wallpaper } from "./wallpaper";
import Focus from "./focus";
import { useAchievements } from "./achievements";
import { useWeather, WeatherLabel } from "./weather";
import styles from "./workspace.module.css";

const loading = () => <p className="m-auto" role="status">Starting…</p>;
const Desktop = dynamic(() => import("./minhos"), { ssr: false, loading });
const MacBook = dynamic(() => import("./macbook"), { ssr: false, loading });
const Phone = dynamic(() => import("./phone"), { ssr: false, loading });
const deviceNames = { monitor: "MinhOS", laptop: "MacBook", phone: "Minh’s iPhone" };

const replies = ["Mrrp! You found my favourite spot.", "Purr… one more, please."];
const breaks = [
  "418 · I'm a teapot. Coffee is a stretch.",
  "200 OK · Coffee brewed. Bugs still pending.",
  "429 · Too many espressos. Try water.",
];

export default function Workspace() {
  const layout = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [walkHost, setWalkHost] = useState<HTMLDivElement | null>(null);
  const [device, setDevice] = useState<Device>();
  const { unlock, achievements } = useAchievements();
  const [wallpaper, setWallpaper] = useState<Wallpaper>("wave");
  const appearance = { wallpaper, setWallpaper };
  const [approaching, setApproaching] = useState<Device>();
  const [walking, setWalking] = useState(false);
  const [sitting, setSitting] = useState(false);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const near = useInView(layout, { once: true, margin: "300px" });
  const visible = useInView(layout);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const { active, midnight } = useSeasonalTheme();
  const [room, setRoom] = useState<ReturnType<typeof createRoom> | null>();
  const weather = useWeather(!!room && (visible || walking));
  const [playing, setPlaying] = useState(false);
  const [coffee, setCoffee] = useState(-1);
  const [pets, setPets] = useState(0);
  const [message, setMessage] = useState("");
  const heart = pets > 0 && (
    <Heart key={pets} className={styles.heart} aria-hidden onAnimationEnd={() => setPets(0)} />
  );
  const [explore, setExplore] = useState(false);
  const [touring, setTouring] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    room?.setWeather(weather?.condition);
  }, [room, weather?.condition]);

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
        view = createRoom(viewport.current!);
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
    if (!room || !midnight || device || (walking ? !walkHost : !visible)) return;
    return room.show(layout.current!, dark, active, midnight - 1, reduced, walking ? walkHost : null, sitting);
  }, [room, visible, active, dark, midnight, reduced, device, walking, walkHost, sitting]);

  useEffect(() => {
    if (!approaching) return;
    const timer = window.setTimeout(() => {
      setDevice(approaching);
      unlock(approaching);
      setApproaching(undefined);
    }, 540);
    return () => clearTimeout(timer);
  }, [approaching, unlock]);

  function openDevice(id: Device) {
    if (!walking && document.activeElement instanceof HTMLElement) setOpener(document.activeElement);
    if (!room || reduced || walking) {
      setDevice(id);
      unlock(id);
    } else {
      room.approachDevice(id);
      setApproaching(id);
    }
  }

  function reset() {
    setApproaching(undefined);
    setExplore(false);
    room?.reset();
  }

  function exit() {
    setDevice(undefined);
    setWalking(false);
    setSitting(false);
    reset();
  }

  const actions = [
    { id: "monitor", icon: Monitor, label: "Open MinhOS", run: () => openDevice("monitor") },
    { id: "laptop", icon: Laptop, label: "Open MacBook", run: () => openDevice("laptop") },
    { id: "book", icon: BookOpen, label: "Resume", href: "#resume" },
    { id: "phone", icon: Smartphone, label: "Open iPhone", run: () => openDevice("phone") },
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
    { id: "cup", icon: Coffee, label: "Coffee break", run: () => {
      const next = (coffee + 1) % breaks.length;
      setCoffee(next);
      unlock("cup");
      setMessage(breaks[next]);
    } },
    { id: "cat", icon: PawPrint, label: "Pet kitten", run: () => {
      if (!walking) room?.reveal(reduced);
      room?.pet();
      unlock("cat");
      setPets(pets + 1);
      setMessage(message === replies[0] ? replies[1] : replies[0]);
    } },
  ];

  return (
    <section id="workspace" aria-labelledby="workspace-title" className="relative px-4 py-16">
      <div
        ref={layout}
        className={styles.layout}
        data-explore={explore}
        data-approaching={approaching}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            if (touring) room?.stopTour();
            else reset();
          }
          if (event.target !== viewport.current || !room) return;
          const x = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
          const y = Number(event.key === "ArrowUp") - Number(event.key === "ArrowDown");
          if (x || y) {
            event.preventDefault();
            room.rotate(x * 0.11, y * 0.08);
          }
        }}
      >
        <div className={styles.heading}>
          <h2 id="workspace-title">My Workspace</h2>
          <p>Try MinhOS, edit code on my MacBook or pick up my iPhone.</p>
          <WeatherLabel weather={weather} />
        </div>
        <div className={styles.stage}>
          <div
            className={styles.viewport}
            ref={viewport}
            role="group"
            data-fallback={room === null}
            tabIndex={room ? 0 : -1}
            aria-label="3D workspace. Drag or use the arrow keys to rotate. Double-click to reset."
            onDoubleClick={reset}
          />
          <div className={styles.tools}>
            {room && (
              <>
                <span>
                  <MoveHorizontal size={16} aria-hidden /> Drag to rotate
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Zoom out"
                  aria-label="Zoom out of workspace"
                  onClick={() => room.zoom(-0.15)}
                >
                  <ZoomOut size={17} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Zoom in"
                  aria-label="Zoom in on workspace"
                  onClick={() => room.zoom(0.15)}
                >
                  <ZoomIn size={17} />
                </Button>
                <Button variant="ghost" size="icon" title="Reset view" aria-label="Reset workspace view" onClick={reset}>
                  <RotateCcw size={16} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={explore}
                  title="Enable wheel zoom"
                  onClick={() => {
                    if (explore) reset();
                    else {
                      setExplore(true);
                      room.zoom(0.23);
                    }
                  }}
                >
                  <Scan size={16} aria-hidden /> {explore ? "Done" : "Explore"}
                </Button>
                <Button variant="ghost" size="sm" onClick={event => {
                  setOpener(event.currentTarget);
                  setWalking(true);
                }}>
                  <Footprints size={16} aria-hidden /> Walk
                </Button>
              </>
            )}
          </div>
        </div>
        <div className={styles.actions}>
          {actions.map(({ id, icon: Icon, label, href, run }) => {
            const content = (
              <>
                <Icon size={18} aria-hidden />
                {label}
                <span className="cursor-can-hover" data-object={id} data-label={label} aria-hidden>
                  {id === "cat" && !walking && heart}
                </span>
              </>
            );
            if (href)
              return (
                <a key={id} href={href} className="cursor-can-hover">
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
          {room !== null && (
            <Button variant="ghost" disabled={!room} aria-pressed={touring} onClick={() => {
              if (!room) return;
              if (touring) return room.stopTour();
              room.reveal(reduced);
              setTouring(true);
              room.startTour(() => setTouring(false));
            }}>
              {touring ? <Square size={18} aria-hidden /> : <Clapperboard size={18} aria-hidden />}
              {touring ? "Stop tour" : "Room tour"}
            </Button>
          )}
          <Focus onComplete={() => unlock("focus")} />
          {achievements}
          <a href="#projects"><ArrowUpRight size={18} /> Projects</a>
          <a href="#contact"><ArrowUpRight size={18} /> Contact</a>
          <noscript><a href={contact.social.github} target="_blank" rel="noreferrer">GitHub</a></noscript>
          <p role="status" className={styles.status}>
            {message}
          </p>
        </div>
      </div>
      {(walking || device) && (
        <Dialog open onOpenChange={exit}>
          <DialogContent
            className={styles.console}
            data-mode={device ?? "walk"}
            data-lenis-prevent
            onMouseDown={event => event.stopPropagation()}
            onCloseAutoFocus={event => {
              event.preventDefault();
              opener?.focus({ preventScroll: true });
            }}
          >
            <header>
              <DialogTitle>{device ? deviceNames[device] : "Inside my workspace"}</DialogTitle>
              {!device && <WeatherLabel weather={weather} compact />}
              <DialogDescription>
                {device ? "Esc to leave" : "Drag to look · WASD to move · E to interact"}
              </DialogDescription>
            </header>
            <div className={styles.screen}>
              {device === "monitor" && <Desktop {...appearance} onExit={exit} />}
              {device === "laptop" && <MacBook {...appearance} />}
              {device === "phone" && <Phone {...appearance} onExit={exit} playing={playing} />}
              {!device && (
                <div ref={setWalkHost} className={styles.walk} data-sitting={sitting}>
                  <div data-scene="" />
                  {actions.map(({ id, label, icon: Icon, run, href }) => {
                    const content = <><Icon size={17} /><span>{label}</span>{id === "cat" && heart}</>;
                    if (href) return (
                      <a key={id} href={href} data-marker={id} title={label} aria-label={label} onClick={exit}>
                        {content}
                      </a>
                    );
                    const marker = (
                      <Button key={id} data-marker={id} aria-label={label} title={label} onClick={run}>
                        {content}
                      </Button>
                    );
                    return id === "calendar" ? <SeasonalSelector key={id}>{marker}</SeasonalSelector> : marker;
                  })}
                  <div className={styles.pad} hidden={sitting}>
                    {([["w", "Forward", ArrowUp], ["a", "Left", ArrowLeft], ["s", "Back", ArrowDown], ["d", "Right", ArrowRight]] as const).map(([key, label, Icon]) => (
                      <button key={key} type="button" aria-label={label} data-step={key}><Icon size={19} /></button>
                    ))}
                  </div>
                  <Button className={styles.sit} onClick={() => setSitting(!sitting)}>
                    <Armchair size={17}/>{sitting ? "Stand up" : "Sit down"}
                  </Button>
                  <p role="status" className={styles.message}>{message}</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
