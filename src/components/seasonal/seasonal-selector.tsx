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
import { selectSeason, useSeasonChoice } from "./use-seasonal-theme";

export default function SeasonalSelector({ children }: { children?: React.ReactElement }) {
  const choice = useSeasonChoice();
  const name = choice === "auto" ? "Auto" : (availableSeasons.find((s) => s.id === choice)?.name ?? "Default");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children ?? (
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-accent"
            aria-label={`Seasonal theme: ${name}`}
            title={`Seasonal theme: ${name}`}
          >
            <CalendarDays size={20} aria-hidden="true" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-[1004] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-44 overflow-y-auto font-sans"
        data-lenis-prevent
      >
        <DropdownMenuLabel>Seasonal theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={choice} onValueChange={selectSeason}>
          <DropdownMenuRadioItem value="auto">Auto</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
          {availableSeasons.map(({ id, name }) => (
            <DropdownMenuRadioItem key={id} value={id}>
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
