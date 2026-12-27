"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Keep the heading in the same client boundary as Radix so asChild receives a concrete element.
export default function HeroName({ name }: { name: string }) {
  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <h1 className="mt-2 font-display text-[clamp(2.5rem,12vw,5.5rem)] leading-none tracking-[-0.055em] text-foreground md:text-[clamp(3.25rem,6.75vw,6rem)]">
          {name}
        </h1>
      </TooltipTrigger>
      <TooltipContent side="top" className="dark:bg-white dark:text-black">
        There’s something waiting for you in DevTools.
      </TooltipContent>
    </Tooltip>
  );
}
