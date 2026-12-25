import { cn } from "@/lib/utils";
import { BoxReveal } from "../reveal-animations";
import { ReactNode, useEffect, useRef } from "react";

export const SectionHeader = ({
  id,
  title,
  desc,
  className,
}: {
  id: string;
  title: string | ReactNode;
  desc?: string;
  className?: string;
}) => {
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || !["summary", "skills", "resume"].includes(id)) return;

    // Clip the scrolling cards and PDF, leaving the star field visible behind the title.
    const content = header.parentElement!.querySelectorAll<HTMLElement>(":scope > div ~ div");
    const update = () => {
      const bottom = header.getBoundingClientRect().bottom;
      content.forEach((element) => {
        const overlap = bottom - element.getBoundingClientRect().top;
        element.style.clipPath = overlap > 0 ? `inset(${overlap}px -1rem -1rem)` : "";
      });
    };

    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      content.forEach((element) => { element.style.clipPath = ""; });
    };
  }, [id]);

  return (
    <div
      ref={headerRef}
      className={cn("sticky top-[70px] mb-96", className)}
    >
      <BoxReveal width="100%">
        <h2
          className={cn(
            "text-4xl text-center md:text-7xl font-bold",
            "text-foreground"
          )}
        >
          {title}
        </h2>
      </BoxReveal>
      <p className="mx-auto pt-2 line-clamp-4 max-w-3xl font-normal text-base text-center text-muted-foreground">
        {desc}
      </p>
    </div>
  );
};
