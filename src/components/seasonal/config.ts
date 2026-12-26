// First matching event wins. Each inclusive range uses MM-DD in its own calendar.
export const seasons = [
  { id: "new-year", name: "New Year", enabled: true, calendar: "solar", dates: [["12-29", "01-03"]] },
  { id: "birthday", name: "Birthday", enabled: true, calendar: "solar", dates: [["02-16", "02-16"]] },
  { id: "lunar-new-year", name: "Lunar New Year", enabled: true, calendar: "lunar", dates: [["12-23", "01-10"]] },
  { id: "valentine", name: "Valentine’s Day", enabled: true, calendar: "solar", dates: [["02-12", "02-14"]] },
  { id: "womens-day", name: "Women’s Day", enabled: true, calendar: "solar", dates: [["03-07", "03-08"]] },
  { id: "april-fools", name: "April Fools’ Day", enabled: true, calendar: "solar", dates: [["04-01", "04-01"]] },
  { id: "hung-kings", name: "Hung Kings Festival", enabled: true, calendar: "lunar", dates: [["03-10", "03-10"]] },
  { id: "vietnam", name: "Vietnam", enabled: true, calendar: "solar", dates: [["04-29", "05-01"], ["09-01", "09-03"]] },
  { id: "mid-autumn", name: "Mid-Autumn Festival", enabled: true, calendar: "lunar", dates: [["08-12", "08-16"]] },
  { id: "halloween", name: "Halloween", enabled: true, calendar: "solar", dates: [["10-25", "10-31"]] },
  { id: "christmas", name: "Christmas", enabled: true, calendar: "solar", dates: [["12-10", "12-28"]] },
] as const;

export type Season = (typeof seasons)[number];
export const availableSeasons = seasons.filter((season) => season.enabled);

export function previewChoice(value: string | null) {
  if (value === "default") return value;
  return availableSeasons.find((season) => season.id === value)?.id ?? "auto";
}
