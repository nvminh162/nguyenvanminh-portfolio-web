"use client";

import { useEffect } from "react";

// A section becomes active when its top crosses this fraction of the viewport.
const thresholds: Record<string, number> = {
  projects: 0.85,
  collaborate: 0.3,
  contact: 0.3,
};

export default function SectionHashSync() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    const fromHash = () => sections.find(section => section.id === location.hash.slice(1));
    let target = fromHash();
    let alignedY = window.scrollY;
    let starts: number[] = [];

    function syncHash() {
      const y = window.scrollY;
      if (target && y === alignedY) return;
      target = undefined;
      const index = starts.findLastIndex(start => y >= start);
      const id = sections[index]?.id;
      if (!id) return;
      const hash = id === "hero" ? "" : `#${id}`;
      if (location.hash !== hash) {
        history.replaceState(null, "", location.pathname + location.search + hash);
      }
    }

    function alignTarget() {
      target?.scrollIntoView({ behavior: "instant" });
      alignedY = window.scrollY;
    }

    function measure() {
      // The Projects pin and the PDF can change heights after the first hash jump.
      starts = sections.map(section => section.getBoundingClientRect().top +
        window.scrollY - window.innerHeight * (thresholds[section.id] ?? 0.5));
      // On tall screens the last section can never reach its usual threshold.
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      starts[starts.length - 1] = Math.min(starts[starts.length - 1], bottom - 1);
      // A resize can arrive before the scroll event that left the requested section.
      if (target && window.scrollY !== alignedY) {
        const rect = target.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) target = undefined;
      }
      if (target) alignTarget();
      else syncHash();
    }

    function onHashChange() {
      target = fromHash();
      if (target) alignTarget();
    }

    measure();
    const observer = new ResizeObserver(measure);
    sections.forEach(section => observer.observe(section));
    window.addEventListener("scroll", syncHash, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", syncHash);
      window.removeEventListener("resize", measure);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  return null;
}
