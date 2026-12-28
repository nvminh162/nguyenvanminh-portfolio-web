"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Copy, Minus, Power, Square, X } from "lucide-react";
import { logoPath } from "@/data/assets";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { apps, type AppId, AppContent } from "./apps";
import Wallpaper from "./wallpaper";
import styles from "./shell.module.css";
import { clock, date, useMinute } from "../use-minute";

function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 216 98" fill="currentColor"><path d={logoPath} /></svg>;
}

function Clock({ compact, now }: { compact: boolean; now: Date }) {
  return (
    <time className={compact ? styles.time : styles.clock} title="Vietnam time">
      {compact ? "Vietnam · " : <span>{date.format(now)}</span>}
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
  const [wallpaper, setWallpaper] = useState<"dusk" | "ocean" | "forest">("dusk");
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
      <Wallpaper />
      <div className={styles.bar}>
        <Mark />
        <button type="button" aria-label="Show desktop" disabled={!active}
          onClick={() => setWindows(stack => stack.map(panel => ({ ...panel, minimized: true })))}>
          Desktop
        </button>
        <Clock now={now} compact />
        <button type="button" aria-label="Shut down MinhOS" title="Shut down MinhOS" onClick={onExit}>
          <Power size={16} />
        </button>
      </div>
      <div className={styles.area}>
        {!active && <Clock now={now} compact={false} />}
        {windows.map(({ id, minimized, maximized, offset }, index) => {
          const { name, icon: Icon, color } = apps.find(app => app.id === id)!;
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
                <Icon color={id === "terminal" ? "currentColor" : color} size={17} aria-hidden="true" />
                <strong>{name}</strong>
                <button type="button" aria-label={`Minimize ${name}`} onClick={() => dismiss(id)}><Minus size={15} /></button>
                <button type="button" aria-label={`${maximized ? "Restore" : "Maximize"} ${name}`} onClick={() => maximize(id)}>
                  {maximized ? <Copy size={14} /> : <Square size={13} />}
                </button>
                <button type="button" aria-label={`Close ${name}`} onClick={() => dismiss(id, true)}><X size={16} /></button>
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
            title={name}
            aria-label={`Open ${name}`}
            onClick={() => id === active ? dismiss(id) : openApp(id)}>
            <span style={{ backgroundColor: color }}><Icon size={24} aria-hidden="true" /></span>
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
      <Mark />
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
