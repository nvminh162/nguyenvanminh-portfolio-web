import assert from "node:assert/strict";
import test from "node:test";
import { calendarSeason, lunarNewYearDisplay, newYearDisplay, untilVietnamMidnight } from "../src/components/seasonal/calendar.ts";
import { availableSeasons, previewChoice, seasons } from "../src/components/seasonal/config.ts";

test("the full calendar follows Vietnam midnight, inclusive ranges and Tết priority", () => {
  const cases = [
    ["2026-12-09", "default"],
    ["2026-12-10", "christmas"],
    ["2026-12-28", "christmas"],
    ["2026-12-29", "new-year"],
    ["2027-01-01", "new-year"],
    ["2027-01-03", "new-year"],
    ["2027-01-04", "default"],
    ["2027-01-29", "default"],
    ["2027-01-30", "lunar-new-year"],
    ["2027-02-14", "lunar-new-year"],
    ["2027-02-15", "lunar-new-year"],
    ["2027-02-16", "birthday"],
    ["2027-02-17", "default"],
    ["2028-02-14", "valentine"],
    ["2027-03-08", "womens-day"],
    ["2027-03-31", "default"],
    ["2027-04-01", "april-fools"],
    ["2027-04-02", "default"],
    ["2027-04-15", "default"],
    ["2027-04-16", "hung-kings"],
    ["2027-04-17", "default"],
    ["2027-04-28", "default"],
    ["2027-04-29", "vietnam"],
    ["2027-05-01", "vietnam"],
    ["2027-05-02", "default"],
    ["2027-08-31", "default"],
    ["2027-09-01", "vietnam"],
    ["2027-09-03", "vietnam"],
    ["2027-09-04", "default"],
    ["2027-09-11", "default"],
    ["2027-09-12", "mid-autumn"],
    ["2027-09-15", "mid-autumn"],
    ["2027-09-16", "mid-autumn"],
    ["2027-09-17", "default"],
    ["2027-10-24", "default"],
    ["2027-10-25", "halloween"],
    ["2027-10-31", "halloween"],
    ["2027-11-01", "default"],
    ["1995-09-09", "mid-autumn"],
    ["1995-10-08", "default"], // Repeated eighth lunar month.
  ];
  for (const [day, expected] of cases) {
    const start = Date.parse(day + "T00:00:00+07:00");
    assert.equal(calendarSeason(start, seasons), expected, day);
    assert.equal(calendarSeason(start + 86_399_999, seasons), expected, day);
  }
  assert.equal(untilVietnamMidnight(Date.parse("2026-12-28T16:59:59.999Z")), 1);
  assert.equal(untilVietnamMidnight(Date.parse("2026-12-28T17:00:00Z")), 86_400_000);
});

test("the badge year changes at Vietnam midnight and only December 31 counts down", () => {
  const midnight = Date.parse("2026-12-31T17:00:00Z");
  assert.equal(previewChoice("new-year"), "new-year");
  assert.equal(calendarSeason(midnight - 1, availableSeasons), "new-year");
  assert.equal(calendarSeason(midnight, availableSeasons), "new-year");
  assert.equal(newYearDisplay(Date.parse("2023-05-14T08:00:00Z")).year, 2023);
  assert.equal(newYearDisplay(Date.parse("2026-12-26T08:00:00Z")).year, 2026);
  assert.deepEqual(newYearDisplay(midnight - 86_400_001), { year: 2026, countdown: false, january: false });
  assert.deepEqual(newYearDisplay(midnight - 86_400_000), { year: 2026, countdown: true, january: false });
  assert.deepEqual(newYearDisplay(midnight - 1), { year: 2026, countdown: true, january: false });
  assert.deepEqual(newYearDisplay(midnight), { year: 2027, countdown: false, january: true });
  assert.equal(newYearDisplay(Date.parse("2027-01-03T16:59:59Z")).year, 2027);
  assert.equal(newYearDisplay(Date.parse("2027-12-29T12:00:00Z")).year, 2027);
  assert.equal(calendarSeason(Date.parse("2027-01-03T17:00:00Z"), availableSeasons), "default");
});

test("Tết uses the incoming Vietnamese zodiac and celebrates the first lunar day in Vietnam", () => {
  assert.equal(previewChoice("lunar-new-year"), "lunar-new-year");
  const start = Date.parse("2027-01-29T17:00:00Z");
  const end = Date.parse("2027-02-15T17:00:00Z");
  assert.equal(calendarSeason(start - 1, availableSeasons), "default");
  assert.equal(calendarSeason(start, availableSeasons), "lunar-new-year");
  assert.equal(calendarSeason(end - 1, availableSeasons), "lunar-new-year");
  assert.equal(calendarSeason(end, availableSeasons), "birthday");
  const midnight = Date.parse("2027-02-05T17:00:00Z");
  const goat = { year: 2027, animal: "Goat", firstDay: false };
  assert.deepEqual(lunarNewYearDisplay(start), goat);
  assert.deepEqual(lunarNewYearDisplay(midnight - 1), goat);
  assert.deepEqual(lunarNewYearDisplay(midnight), { ...goat, firstDay: true });
  assert.deepEqual(lunarNewYearDisplay(midnight + 86_400_000), goat);
  assert.equal(lunarNewYearDisplay(Date.parse("2021-05-14")).animal, "Buffalo");
  assert.equal(lunarNewYearDisplay(Date.parse("2023-05-14")).animal, "Cat");
  assert.equal(lunarNewYearDisplay(Date.parse("2026-12-26")).animal, "Horse");
});

test("Valentine's Day covers February 12–14 in Vietnam unless Tết takes priority", () => {
  assert.equal(previewChoice("valentine"), "valentine");
  const start = Date.parse("2028-02-11T17:00:00Z");
  const end = Date.parse("2028-02-14T17:00:00Z");
  assert.equal(calendarSeason(start - 1, availableSeasons), "default");
  assert.equal(calendarSeason(start, availableSeasons), "valentine");
  assert.equal(calendarSeason(end - 1, availableSeasons), "valentine");
  assert.equal(calendarSeason(end, availableSeasons), "default");
  assert.equal(calendarSeason(Date.parse("2027-02-14T08:00:00Z"), availableSeasons), "lunar-new-year");
});

test("Women's Day runs from March 7 through March 8 in Vietnam", () => {
  assert.equal(previewChoice("womens-day"), "womens-day");
  const start = Date.parse("2027-03-06T17:00:00Z");
  const end = Date.parse("2027-03-08T17:00:00Z");
  assert.equal(calendarSeason(start - 1, availableSeasons), "default");
  assert.equal(calendarSeason(start, availableSeasons), "womens-day");
  assert.equal(calendarSeason(end - 1, availableSeasons), "womens-day");
  assert.equal(calendarSeason(end, availableSeasons), "default");
});

test("Birthday takes February 16 in Vietnam, even during Tết, then restores the calendar", () => {
  assert.equal(previewChoice("birthday"), "birthday");
  for (const [year, surrounding] of [[2026, "lunar-new-year"], [2028, "default"]]) {
    const start = Date.parse(`${year}-02-16T00:00:00+07:00`);
    const end = start + 86_400_000;
    assert.equal(calendarSeason(start - 1, availableSeasons), surrounding);
    assert.equal(calendarSeason(start, availableSeasons), "birthday");
    assert.equal(calendarSeason(end - 1, availableSeasons), "birthday");
    assert.equal(calendarSeason(end, availableSeasons), surrounding);
  }
});

test("the selector offers all eleven events and rejects unknown IDs", () => {
  assert.equal(availableSeasons.length, 11);
  assert.equal(previewChoice(null), "auto");
  assert.equal(previewChoice("unknown"), "auto");
  assert.equal(previewChoice("default"), "default");
  for (const { id, enabled } of seasons) {
    assert.equal(previewChoice(id), enabled ? id : "auto");
  }
  const overlap = Date.parse("2027-02-14T00:00:00Z");
  assert.equal(calendarSeason(overlap, []), "default");
  assert.equal(calendarSeason(overlap, seasons.filter(s => s.id === "valentine")), "valentine");
  assert.equal(availableSeasons.every(s => s.enabled), true);
});
