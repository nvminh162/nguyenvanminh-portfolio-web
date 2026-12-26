"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { calendarSeason, untilVietnamMidnight } from "./calendar";
import { availableSeasons, previewChoice } from "./config";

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

const today = () => calendarSeason(Date.now(), availableSeasons);

export function useSeasonalTheme() {
  const choice = previewChoice(useSearchParams().get("season"));
  const automatic = useSyncExternalStore(subscribe, today, () => "default" as const);
  return { choice, active: choice === "auto" ? automatic : choice };
}
