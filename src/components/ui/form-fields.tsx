"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const fieldStyle = cn(
  "flex w-full rounded-md border-none bg-gray-50 px-3 py-2 text-sm text-black shadow-input",
  "placeholder:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "disabled:cursor-not-allowed disabled:opacity-50 group-hover/input:shadow-none transition duration-400",
  "dark:bg-zinc-800 dark:text-white dark:placeholder:text-neutral-400 dark:shadow-[0px_0px_1px_1px_var(--neutral-700)]",
);

function FieldFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className="group/input rounded-lg p-0.5 hover:bg-[radial-gradient(100px_circle_at_var(--pointer),hsl(var(--ring)),transparent_80%)]"
      onMouseMove={({ currentTarget, clientX, clientY }) => {
        const { left, top } = currentTarget.getBoundingClientRect();
        currentTarget.style.setProperty("--pointer", `${clientX - left}px ${clientY - top}px`);
      }}
    >
      {children}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <FieldFrame>
      <input className={cn(fieldStyle, "h-10", className)} {...props} />
    </FieldFrame>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <FieldFrame>
      <textarea className={cn(fieldStyle, "min-h-20 h-28", className)} {...props} />
    </FieldFrame>
  );
}
