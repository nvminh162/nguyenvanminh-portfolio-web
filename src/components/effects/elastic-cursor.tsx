"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMediaQuery } from "@/hooks/use-media-query";

const DIAMETER = 50;

export default function ElasticCursor() {
  const enabled = useMediaQuery("(min-width: 769px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!enabled || !ring || !dot) return;

    let hover: Element | null = null;
    const position = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    // Reuse one tween for the elastic trail. Once settled, the cursor is idle.
    const stretch = () => {
      if (hover) return;
      const dx = (pointer.x - position.x) * 1.2;
      const dy = (pointer.y - position.y) * 1.2;
      const scale = Math.min(Math.hypot(dx, dy) / 735, 0.35);
      gsap.set(ring, {
        x: position.x,
        y: position.y,
        rotate: Math.atan2(dy, dx) * 180 / Math.PI,
        width: DIAMETER + scale * 300,
        scaleX: 1 + scale,
        scaleY: 1 - scale * 2,
      });
    };

    const follow = gsap.to(position, {
      x: 0, y: 0, paused: true,
      duration: 1.5, ease: "elastic.out(1, 0.5)", onUpdate: stretch,
    });

    function move(event: MouseEvent) {
      if (!ring || !dot) return;
      ring.style.visibility = dot.style.visibility = "visible";
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      dot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;

      const target = event.target instanceof Element ? event.target.closest(".cursor-can-hover") : null;
      if (hover !== target) {
        hover = target;
        gsap.killTweensOf(ring);
        if (hover) {
          const rect = hover.getBoundingClientRect();
          gsap.to(ring, {
            rotate: 0, scaleX: 1, scaleY: 1,
            width: rect.width + 20, height: rect.height + 20,
            x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
            borderRadius: 10, duration: 1.5, ease: "elastic.out(1, 0.3)",
          });
        } else {
          gsap.to(ring, { borderRadius: DIAMETER, height: DIAMETER });
        }
      }

      follow.vars.x = pointer.x;
      follow.vars.y = pointer.y;
      follow.invalidate().restart();
    }

    function hide() {
      if (ring && dot) ring.style.visibility = dot.style.visibility = "hidden";
    }

    window.addEventListener("mousemove", move);
    document.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", hide);
      follow.kill();
      gsap.killTweensOf(ring);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div
        ref={ringRef}
        id="jelly-id"
        aria-hidden="true"
        className="invisible fixed left-0 top-0 z-[100] size-[50px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black dark:border-white pointer-events-none will-change-transform backdrop-invert"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="invisible fixed left-0 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none backdrop-invert"
      />
    </>
  );
}
