"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CodeXml, Columns2, Pause, Play, SlidersHorizontal, SquareTerminal, Volume2, VolumeX } from "lucide-react";
import { trackTitle } from "@/components/header/background-music";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { appleLogoPath } from "@/data/assets";
import { contact } from "@/data/contact";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Editor, sample, Terminal } from "./developer-tools";
import { useTrack } from "./minhos/use-track";
import { clock, useMinute } from "./use-minute";
import { DeviceAppearance, Wallpaper, type WallpaperProps } from "./wallpaper";
import styles from "./macbook.module.css";

const views = [
  { name: "Code", icon: CodeXml },
  { name: "Split", icon: Columns2 },
  { name: "Terminal", icon: SquareTerminal },
] as const;

function Playback() {
  const { playing, volume, setVolume, toggle, duration, position, seek, error } = useTrack();
  const Speaker = volume ? Volume2 : VolumeX;
  const Action = playing ? Pause : Play;
  return (
    <div className="grid gap-2 border-t pt-3">
      <div className="flex items-center justify-between">
        <strong>{trackTitle}</strong>
        <Button variant="secondary" size="icon" className="rounded-full" onClick={toggle}
          aria-label={`${playing ? "Pause" : "Play"} ${trackTitle}`}>
          <Action size={16} fill="currentColor" />
        </Button>
      </div>
      {duration > 0 && <input aria-label="Track position" type="range" max={duration} step="0.1"
        value={position} onChange={e => seek(e.target.valueAsNumber)} />}
      <label className="flex items-center gap-2">
        <Speaker size={16} aria-hidden />
        <input aria-label="Music volume" className="min-w-0 flex-1" type="range" value={volume}
          aria-valuetext={volume + "%"} onChange={e => setVolume(e.target.valueAsNumber)} />
        <span className="w-10 text-right tabular-nums">{volume}%</span>
      </label>
      {error && <p role="alert">Playback unavailable</p>}
    </div>
  );
}

export default function MacBook({ wallpaper, setWallpaper }: WallpaperProps) {
  const [text, setText] = useState(sample);
  const [view, setView] = useState<(typeof views)[number]["name"]>("Split");
  const narrow = useMediaQuery("(max-width: 819px)");
  const current = narrow && view === "Split" ? "Code" : view;
  const panels = useRef<HTMLDivElement>(null);
  const now = useMinute();

  function run(line: string) {
    if (line === "cat profile.ts") return text;
    if (line === "code") {
      if (current === "Terminal") setView("Code");
      requestAnimationFrame(() => panels.current?.querySelector("textarea")?.focus({ preventScroll: true }));
      return "Opened profile.ts";
    }
  }

  return (
    <div className={styles.mac}>
      <Wallpaper wallpaper={wallpaper} />
      <div className={styles.bar}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={appleLogoPath} /></svg>
        <strong>MacBook</strong>
        <Popover modal>
          <PopoverTrigger className={styles.trigger} aria-label="Control Center" title="Control Center">
            <SlidersHorizontal size={16} aria-hidden />
          </PopoverTrigger>
          <PopoverContent align="end" collisionPadding={12} data-lenis-prevent aria-label="Control Center"
            className="z-[1010] grid max-h-[var(--radix-popover-content-available-height)] w-[min(320px,92vw)] gap-4 overflow-auto rounded-2xl bg-popover/95 font-sans text-sm shadow-xl backdrop-blur-xl">
            <DeviceAppearance wallpaper={wallpaper} setWallpaper={setWallpaper} />
            <Playback />
          </PopoverContent>
        </Popover>
        <time title="Vietnam time">{clock.format(now)}</time>
      </div>
      <div className={styles.workbench}>
        <div className={styles.toolbar}>
          <div role="group" aria-label="Workspace layout">
            {views.map(({ name, icon: Icon }) => narrow && name === "Split" ? null : (
              <button key={name} type="button" aria-pressed={current === name} onClick={() => setView(name)}>
                <Icon size={16} aria-hidden />{name}
              </button>
            ))}
          </div>
          <a href={contact.social.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden /></a>
        </div>
        <div className={styles.panels} ref={panels}>
          <div hidden={current === "Terminal"}>
            <Editor text={text} setText={setText} />
          </div>
          <div hidden={current === "Code"}>
            <Terminal title="MacBook / Portfolio terminal" run={run}
              help="cat profile.ts — print your draft · code — focus the editor"
              shortcuts={["whoami", "skills", "projects", "cat profile.ts", "clear"]} />
          </div>
        </div>
      </div>
    </div>
  );
}
