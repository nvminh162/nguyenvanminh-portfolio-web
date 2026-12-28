"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Maximize2, Minimize2, Minus, Power, ToggleRight, Wifi, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useMediaQuery } from "@/hooks/use-media-query";
import { apps, type AppId, AppContent, type Wallpaper as WallpaperName } from "./apps";
import Wallpaper from "./wallpaper";
import styles from "./shell.module.css";
import { clock, date, useMinute } from "../use-minute";

function AppleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.1 5.6C11.8 3.2 14.1.3 16.9 0c.3 2.6-2.2 5.7-4.8 5.6ZM20.9 8.2c-4 2.3-3.8 8 .7 9.7-1 2.5-3.2 6-5.3 6-1.6 0-2.4-1-4.3-1-1.7 0-2.8 1-4.1 1C5.1 23.9 2 17.5 2 13c0-4 2.5-7 6-7 1.5 0 3.1 1.1 4.1 1.1s2.9-1.3 4.8-1.2c1.5 0 3 .8 4 2.3Z" />
    </svg>
  );
}

function Clock({ compact, now }: { compact: boolean; now: Date }) {
  return (
    <time className={compact ? styles.time : styles.clock} title="Vietnam time">
      <span>{date.format(now)}</span>
      {clock.format(now)}
    </time>
  );
}

function DockCat() {
  const [happy, setHappy] = useState(false);
  return (
    <button type="button" className={styles.cat} aria-label="Pet the desktop cat" onClick={() => setHappy(true)}
      onBlur={() => setHappy(false)} onPointerLeave={() => setHappy(false)}>
      {happy && <span aria-hidden="true">♥</span>}
      <svg viewBox="0 0 26 18" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#e67630" d="M10 12H5V9H4V4H1v7h2v3h7z" />
        <path fill="#ffac55" d="M6 17v-6h2V9h5V3h2v1h2v2h4V4h2V3h1v5h1v5h-2v2h-2v2h-3v-2h-8v2z" />
        <path fill="#e67630" d="M17 6h1v2h-1zm2 0h1v2h-1zm-9 3h1v3h-1zm2 0h1v2h-1z" />
        <path fill="#fff2d7" d="M1 4h3v2H1zm5 12h4v1H6zm12 0h3v1h-3zm-3-4h8v2h-8z" />
        <path fill="#2a172d" d={happy ? "M15 10h3v1h-3zm6 0h3v1h-3zm-2 2h1v1h-1z" : "M16 9h1v2h-1zm6 0h1v2h-1zm-3 3h1v1h-1z"} />
      </svg>
    </button>
  );
}

type Panel = { id: AppId; offset: number; minimized?: boolean; maximized?: boolean };
type Props = { onExit: () => void };

function Desktop({ onExit }: Props) {
  const now = useMinute();
  const [wallpaper, setWallpaper] = useState<WallpaperName>("wave");
  const [windows, setWindows] = useState<Panel[]>([]);
  const active = windows.findLast(panel => !panel.minimized)?.id;
  const drag = useRef<{ x: number; y: number } | null>(null);
  const dock = useRef<HTMLDivElement>(null);

  function openApp(id: AppId) {
    setWindows(stack => [
      ...stack.filter(panel => panel.id !== id),
      { offset: [0, 32, -32][stack.length % 3], ...stack.find(panel => panel.id === id), id, minimized: false },
    ]);
  }

  function dismiss(id: AppId, close = false) {
    setWindows(stack => close
      ? stack.filter(panel => panel.id !== id)
      : stack.map(panel => panel.id === id ? { ...panel, minimized: true } : panel));
    dock.current?.querySelector<HTMLButtonElement>(`[data-app="${id}"]`)?.focus({ preventScroll: true });
  }

  function maximize(id: AppId) {
    setWindows(stack => stack.map(panel => panel.id === id ? { ...panel, maximized: !panel.maximized } : panel));
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return;
    const title = event.currentTarget;
    const panel = title.parentElement!;
    drag.current = { x: event.clientX - panel.offsetLeft, y: event.clientY - panel.offsetTop };
    title.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const title = event.currentTarget;
    if (!drag.current || !title.hasPointerCapture(event.pointerId)) return;
    const panel = title.parentElement!;
    panel.style.setProperty("--x", event.clientX - drag.current.x + "px");
    panel.style.setProperty("--y", event.clientY - drag.current.y + "px");
  }

  return (
    <div className={styles.desktop} data-wallpaper={wallpaper} data-active={!!active}>
      {wallpaper !== "wave" && <Wallpaper />}
      <div className={styles.bar}>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Apple menu"><AppleLogo /></DropdownMenuTrigger>
          <DropdownMenuContent align="start" className={styles.menu}>
            <DropdownMenuItem onSelect={() => openApp("settings")}>System Settings…</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onExit}>Shut down MinhOS</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <strong>{apps.find(app => app.id === active)?.name ?? "Finder"}</strong>
        <DropdownMenu>
          <DropdownMenuTrigger>Go</DropdownMenuTrigger>
          <DropdownMenuContent align="start" className={styles.menu}>
            {apps.map(({ id, name, icon: Icon }) => (
              <DropdownMenuItem key={id} onSelect={() => openApp(id)}><Icon size={15} />{name}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger>Window</DropdownMenuTrigger>
          <DropdownMenuContent align="start" className={styles.menu}>
            <DropdownMenuItem disabled={!active} onSelect={() => setWindows(stack => stack.map(panel => ({ ...panel, minimized: true })))}>
              Show desktop
            </DropdownMenuItem>
            {windows.map(({ id }) => (
              <DropdownMenuItem key={id} onSelect={() => openApp(id)}>{apps.find(app => app.id === id)?.name}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Wifi size={16} aria-hidden="true" />
        <button type="button" aria-label="System Settings" onClick={() => openApp("settings")}><ToggleRight size={18} /></button>
        <Clock now={now} compact />
      </div>
      <div className={styles.area}>
        {!active && <Clock now={now} compact={false} />}
        {windows.map(({ id, minimized, maximized, offset }, index) => {
          const { name } = apps.find(app => app.id === id)!;
          return (
            <div
              key={id}
              role="region"
              aria-label={name}
              hidden={minimized}
              data-max={!!maximized}
              data-front={active === id}
              className={styles.panel}
              style={{ zIndex: index + 1, "--offset": offset + "px" } as CSSProperties}
              onPointerDownCapture={() => { if (active !== id) openApp(id); }}
              onFocusCapture={() => { if (active !== id) openApp(id); }}
            >
              <div
                className={styles.title}
                onDoubleClick={event => {
                  if (!(event.target as Element).closest("button")) maximize(id);
                }}
                onPointerDown={maximized ? undefined : startDrag}
                onPointerMove={move}
              >
                <button type="button" aria-label={`Close ${name}`} onClick={() => dismiss(id, true)}><X /></button>
                <button type="button" aria-label={`Minimize ${name}`} onClick={() => dismiss(id)}><Minus /></button>
                <button type="button" aria-label={`${maximized ? "Restore" : "Maximize"} ${name}`} onClick={() => maximize(id)}>
                  {maximized ? <Minimize2 /> : <Maximize2 />}
                </button>
                <strong>{name}</strong>
              </div>
              <div className={styles.content}>
                <AppContent id={id} onExit={onExit} openApp={openApp} wallpaper={wallpaper} setWallpaper={setWallpaper} />
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.dock} ref={dock}>
        {!active && <DockCat />}
        {apps.map(({ id, name, icon: Icon, color }) => (
          <button type="button" key={id} data-app={id}
            data-open={windows.some(panel => panel.id === id)}
            aria-pressed={id === active}
            aria-label={`Open ${name}`}
            onClick={() => id === active ? dismiss(id) : openApp(id)}>
            <span style={{ backgroundColor: color }}>
              {id === "files" ? (
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#e2f4ff" d="M26 0h22v48H24q-3-9-2-20h-7Q18 10 26 0" />
                  <path d="M11 13v5m23-5v5M8 31q16 12 32 0" fill="none" stroke="#102340" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              ) : id === "browser" ? (
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <circle cx="24" cy="24" r="21" fill="#079fee" stroke="white" strokeWidth="3" />
                  <circle cx="24" cy="24" r="17" fill="none" stroke="white" strokeWidth="3" strokeDasharray="1 2.56" />
                  <path fill="white" d="M9 39l12-18 6 6z" /><path fill="#ff302c" d="M39 9L21 21l6 6z" />
                </svg>
              ) : <Icon aria-hidden="true" />}
            </span>
            <small>{name}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function MinhOS({ onExit }: Props) {
  const [power, setPower] = useState<"off" | "boot" | "on">("off");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (power !== "boot") return;
    const timer = window.setTimeout(() => setPower("on"), 1200);
    return () => clearTimeout(timer);
  }, [power]);

  if (power === "on") return <Desktop onExit={onExit} />;
  return (
    <div className={styles.boot}>
      <AppleLogo />
      {power === "boot" ? (
        <div role="status" className={styles.progress}><span className="sr-only">Starting MinhOS</span></div>
      ) : (
        <Button type="button" onClick={() => setPower(reduced ? "on" : "boot")}>
          <Power size={18} /> Power on MinhOS
        </Button>
      )}
    </div>
  );
}
