"use client";

import { useEffect, useSyncExternalStore } from "react";
import { calendarSeason, untilVietnamMidnight } from "./calendar";
import { availableSeasons, previewChoice } from "./config";

let choice: ReturnType<typeof previewChoice> = "auto";
const listeners = new Set<() => void>();

export function selectSeason(value: string | null) {
  choice = previewChoice(value);
  listeners.forEach((notify) => notify());
}

function subscribeChoice(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useSeasonChoice() {
  return useSyncExternalStore(subscribeChoice, () => choice, () => "auto" as const);
}

function subscribe(onChange: () => void) {
  let timer: number;
  function schedule() {
    window.clearTimeout(timer);
    if (document.hidden) return;
    onChange();
    timer = window.setTimeout(schedule, untilVietnamMidnight(Date.now()));
  }
  schedule();
  document.addEventListener("visibilitychange", schedule);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", schedule);
  };
}

const nextMidnight = () => {
  const now = Date.now();
  return now + untilVietnamMidnight(now);
};

/** Re-evaluate Auto at Vietnam midnight and when a background tab becomes visible. */
export function useSeasonalTheme() {
  const choice = useSeasonChoice();
  useEffect(() => {
    // Consume direct preview links once so refreshing returns to Auto.
    const url = new URL(window.location.href);
    if (!url.searchParams.has("season")) return;
    selectSeason(url.searchParams.get("season"));
    url.searchParams.delete("season");
    window.history.replaceState(null, "", url);
  }, []);
  const midnight = useSyncExternalStore(subscribe, nextMidnight, () => 0);
  if (!midnight) return { active: "default", midnight } as const;
  // The final millisecond of today is stable until the next Vietnam midnight.
  const active = choice === "auto" ? calendarSeason(midnight - 1, availableSeasons) : choice;
  return { active, midnight };
}
