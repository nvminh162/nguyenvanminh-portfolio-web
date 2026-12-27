"use client";

import { motion, useInView } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  id: string;
  title: ReactNode;
  desc?: string;
  className?: string;
};

export function SectionHeader({ id, title, desc, className }: SectionHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  // Observe the wrapper because the initial translation can fully clip the title.
  const inView = useInView(headerRef, { once: true });

  useEffect(() => {
    const header = headerRef.current;
    if (!header || !["summary", "skills", "resume"].includes(id)) return;

    // Clip only the following content so the stars stay visible through the sticky title.
    const content = Array.from(header.parentElement!.querySelectorAll<HTMLElement>(":scope > div ~ div"));
    const update = () => {
      const bottom = header.getBoundingClientRect().bottom;
      const overlaps = content.map(element => bottom - element.getBoundingClientRect().top);
      content.forEach((element, index) => {
        const clip = overlaps[index] > 0 ? `inset(${overlaps[index]}px -1rem -1rem)` : "";
        if (element.style.clipPath !== clip) element.style.clipPath = clip;
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
      } else {
        stop();
      }
    });
    function stop() {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    }
    observer.observe(header);
    return () => {
      observer.disconnect();
      stop();
      content.forEach(element => { element.style.clipPath = ""; });
    };
  }, [id]);

  return (
    <div ref={headerRef} className={cn("sticky top-[70px] mb-96", !desc && "pb-2", className)}>
      <div className="overflow-hidden">
        <motion.h2
          initial={{ opacity: 0, y: 75 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5 }}
          className="text-center text-4xl font-bold text-foreground md:text-7xl"
        >
          {title}
        </motion.h2>
      </div>
      {desc && (
        <p className="mx-auto line-clamp-4 max-w-3xl pt-2 text-center text-base font-normal text-muted-foreground">
          {desc}
        </p>
      )}
    </div>
  );
}
