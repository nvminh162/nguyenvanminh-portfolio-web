"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Check, Coffee, Crosshair, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import styles from "./focus.module.css";

const durations = { Focus: 25 * 60000, Break: 5 * 60000 };
type Mode = keyof typeof durations;

export default function Focus({ onComplete }: { onComplete?: () => void }) {
  const [mode, setMode] = useState<Mode>("Focus");
  const [remaining, setRemaining] = useState(durations.Focus);
  const [deadline, setDeadline] = useState(0);
  const duration = durations[mode];
  const done = remaining === 0;
  const active = remaining < duration && !done;
  const state = deadline ? (mode === "Focus" ? "Focusing" : "Resting") : done ? "Complete" : active ? "Paused" : "Ready";
  const action = deadline ? "Pause" : done ? "Start again" : active ? "Resume" : "Start";
  const seconds = Math.ceil(remaining / 1000);
  const time = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
  const Icon = done ? Check : mode === "Focus" ? Crosshair : Coffee;
  const completed = useEffectEvent(() => onComplete?.());

  useEffect(() => {
    if (done && mode === "Focus") completed();
  }, [done, mode]);

  useEffect(() => {
    if (!deadline) return;
    // A deadline keeps elapsed time accurate when the browser throttles background tabs.
    let timer: number;
    function tick() {
      clearTimeout(timer);
      const left = Math.max(0, Math.min(duration, deadline - Date.now()));
      setRemaining(left);
      if (left) timer = window.setTimeout(tick, left % 1000 || 1000);
      else setDeadline(0);
    }
    timer = window.setTimeout(tick, Math.min(1000, Math.max(0, deadline - Date.now())));
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline, duration]);

  function reset(next: Mode) {
    setDeadline(0);
    setMode(next);
    setRemaining(durations[next]);
  }

  function toggle() {
    if (deadline) {
      setRemaining(Math.max(0, Math.min(duration, deadline - Date.now())));
      setDeadline(0);
    } else {
      if (done) setRemaining(duration);
      setDeadline(Date.now() + (remaining || duration));
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="tabular-nums">
          <Timer size={18} aria-hidden />{mode}{done ? " done" : deadline || active ? " " + time : ""}
        </Button>
      </DialogTrigger>
      <DialogContent data-lenis-prevent data-session={mode} className={styles.panel}>
        <DialogTitle className="flex items-center gap-2"><Timer size={20} aria-hidden />Focus timer</DialogTitle>
        <div className="grid grid-cols-2 rounded-full bg-muted p-1" role="group" aria-label="Session">
          {(["Focus", "Break"] as const).map(option => (
            <Button key={option} variant="ghost" size="sm" aria-pressed={mode === option}
              disabled={!!deadline} onClick={() => mode !== option && reset(option)}
              className="rounded-full aria-pressed:bg-background aria-pressed:shadow-sm disabled:aria-pressed:opacity-100">
              {option} · {durations[option] / 60000} min
            </Button>
          ))}
        </div>
        <div className={styles.dial}>
          <svg viewBox="0 0 240 240" aria-hidden>
            <circle cx="120" cy="120" r="112" fill="none" stroke="currentColor" opacity=".12" strokeWidth="5" />
            <circle cx="120" cy="120" r="112" fill="none" stroke="currentColor" strokeLinecap="round"
              strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - remaining / duration}
              transform="rotate(-90 120 120)" />
          </svg>
          <Icon className={styles.symbol} aria-hidden />
          <strong role="timer">{time}</strong>
          <span role="status">{state}</span>
        </div>
        <div className="flex justify-center gap-3">
          <Button className="h-11 w-36 gap-2 rounded-full" onClick={toggle}>
            {deadline ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            {action}
          </Button>
          <Button variant="outline" size="icon" aria-label="Reset timer" title="Reset timer"
            className="size-11 rounded-full" onClick={() => reset(mode)}>
            <RotateCcw size={17} aria-hidden />
          </Button>
        </div>
        <DialogDescription className="text-center text-xs">The timer keeps running when you close this panel.</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
