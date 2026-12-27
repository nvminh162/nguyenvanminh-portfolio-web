import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export default function SectionWrapper({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) {
  return (
    <section className={cn("relative", className)} {...props}>
      <div className="w-full h-full">{children}</div>
    </section>
  );
}
