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
  const year = date.getUTCFullYear();
  const countdown = date.getUTCMonth() === 11 && date.getUTCDate() === 31;
  return { year, countdown, january };
}

function lunarDay(date: Date) {
  const year = date.getUTCFullYear();
  if (year <= 1200 || year > 2199) return;
  const { month, day, leap_month } = new SolarDate({
    year, month: date.getUTCMonth() + 1, day: date.getUTCDate(),
  }).toLunarDate().get();
  if (!leap_month) return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const zodiac = [
  "Rat", "Buffalo", "Tiger", "Cat", "Dragon", "Snake",
  "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig",
];

export function lunarNewYearDisplay(now: number) {
  const date = new Date(now + vietnamOffset);
  // The entire Tết window falls in the Gregorian year of the incoming zodiac.
  const year = date.getUTCFullYear();
  return { year, animal: zodiac[(year - 4) % 12], firstDay: lunarDay(date) === "01-01" };
}

/** The first matching window wins. Ranges that wrap past December use either side of New Year. */
export function calendarSeason(now: number, events: readonly Season[]): Season["id"] | "default" {
  if (!events.length) return "default";

  // Read the UTC+7 calendar date without using the visitor's local time zone.
  const date = new Date(now + vietnamOffset);
  const solar = date.toISOString().slice(5, 10);
  const lunar = events.some((event) => event.calendar === "lunar") ? lunarDay(date) : undefined;

  const match = events.find((event) => {
    const today = event.calendar === "solar" ? solar : lunar;
    if (!today) return false;
    return event.dates.some(([start, end]) =>
      start <= end ? start <= today && today <= end : today >= start || today <= end
    );
  });
  return match?.id ?? "default";
}
