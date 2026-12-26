import { SolarDate } from "@nghiavuive/lunar_date_vi";
import type { Season } from "./config";

const vietnamOffset = 7 * 60 * 60 * 1000;
const dayMs = 24 * 60 * 60 * 1000;

export function untilVietnamMidnight(now: number) {
  return dayMs - ((now + vietnamOffset) % dayMs);
}

export function newYearDisplay(now: number) {
  const date = new Date(now + vietnamOffset);
  const january = date.getUTCMonth() === 0 && date.getUTCDate() <= 3;
  const year = date.getUTCFullYear() + (january ? 0 : 1);
  const countdown = date.getUTCMonth() === 11 && date.getUTCDate() === 31;
  return { year, countdown, january };
}

export function calendarSeason(now: number, events: readonly Season[]) {
  if (!events.length) return "default";

  // Read the UTC+7 calendar date without using the visitor's local time zone.
  const date = new Date(now + vietnamOffset);
  const solar = date.toISOString().slice(5, 10);
  const year = date.getUTCFullYear();
  let lunar: string | undefined;
  if (year > 1200 && year <= 2199 && events.some((event) => event.calendar === "lunar")) {
    const { month, day, leap_month } = new SolarDate({
      year, month: date.getUTCMonth() + 1, day: date.getUTCDate(),
    }).toLunarDate().get();
    if (!leap_month) {
      lunar = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }

  const match = events.find((event) => {
    const today = event.calendar === "solar" ? solar : lunar;
    if (!today) return false;
    return event.dates.some(([start, end]) =>
      start <= end ? start <= today && today <= end : today >= start || today <= end
    );
  });
  return match?.id ?? "default";
}
