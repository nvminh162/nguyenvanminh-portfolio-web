"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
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
import { availableSeasons, previewChoice } from "./config";
import { selectSeason } from "./use-seasonal-theme";

export default function SeasonalSelector() {
  const choice = previewChoice(useSearchParams().get("season"));
  const name = choice === "auto" ? "Auto" : availableSeasons.find((s) => s.id === choice)?.name ?? "Default";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="mr-2 size-9 gap-2 border-foreground/25 bg-background/70 font-sans normal-case hover:bg-accent md:mr-4 md:h-10 md:w-auto md:px-3"
          aria-label={`Preview seasonal theme: ${name}`}
          title={`Seasonal theme: ${name}`}
        >
          <CalendarDays size={18} aria-hidden="true" />
          <span className="hidden md:inline">Season · {name}</span>
          <ChevronDown className="hidden md:block" size={14} aria-hidden="true" />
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
