"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { calendarSeason, untilVietnamMidnight } from "./calendar";
import { availableSeasons, previewChoice } from "./config";

export function selectSeason(choice: string) {
  const url = new URL(window.location.href);
  if (choice === "auto") url.searchParams.delete("season");
  else url.searchParams.set("season", choice);
  window.history.replaceState(null, "", url);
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

export function useSeasonalTheme() {
  const choice = previewChoice(useSearchParams().get("season"));
  const midnight = useSyncExternalStore(subscribe, nextMidnight, () => 0);
  if (!midnight) return { active: "default", midnight };
  // The final millisecond of today is stable until the next Vietnam midnight.
  const active = choice === "auto" ? calendarSeason(midnight - 1, availableSeasons) : choice;
  return { active, midnight };
}
