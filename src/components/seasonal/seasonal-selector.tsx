"use client";

import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { availableSeasons } from "./config";
import { useSeasonalTheme } from "./use-seasonal-theme";

function selectSeason(choice: string) {
  const url = new URL(window.location.href);
  if (choice === "auto") url.searchParams.delete("season");
  else url.searchParams.set("season", choice);
  window.history.replaceState(null, "", url);
}

export default function SeasonalSelector() {
  const { choice, active } = useSeasonalTheme();
  const name = availableSeasons.find((season) => season.id === active)?.name ?? "Default";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="mr-2 size-8 hover:bg-accent md:mr-4"
          aria-label="Preview seasonal theme"
          title={`Seasonal theme: ${name}`}
        >
          <CalendarDays size={18} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-[1001] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-44 overflow-y-auto font-sans" data-lenis-prevent>
        <DropdownMenuLabel>Seasonal theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={choice} onValueChange={selectSeason}>
          <DropdownMenuRadioItem value="auto">Auto</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
          {availableSeasons.map(({ id, name }) => (
            <DropdownMenuRadioItem key={id} value={id}>{name}</DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
