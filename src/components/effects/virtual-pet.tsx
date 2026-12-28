"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Season } from "../seasonal/config";
import { useSeasonalTheme } from "../seasonal/use-seasonal-theme";
import styles from "./virtual-pet.module.css";

const charms = {
  default: "",
  "new-year": "🎇",
  birthday: "🎉",
  "lunar-new-year": "🧧",
  valentine: "💗",
  "womens-day": "🌸",
  "april-fools": "🐟",
  "hung-kings": "🥁",
  vietnam: "⭐",
  "mid-autumn": "🏮",
  halloween: "🎃",
  christmas: "🎄",
} satisfies Record<Season["id"] | "default", string>;

// Check the entire walking path once the page settles, including space for the hide button.
function findEdge(size: number, decorated: boolean) {
  const width = document.documentElement.clientWidth;
  const floor = innerHeight - size - 12;
  const obstacles = Array.from(document.querySelectorAll(
    "main :is(a, button, p, h1, div:has(> h2), h3, h4, article, form, canvas, #portrait-frame, [data-lenis-prevent]), footer",
  ), element => element.getBoundingClientRect());
  const clear = (x: number, y: number, distance: number) => obstacles.every(rect =>
    rect.right < x - 8 || rect.left > x + distance + size + 8 || rect.bottom < y - 22 || rect.top > y + size + 6);
  const edges = Array.from(document.querySelectorAll("main > section"), section => {
    const { top, bottom } = section.getBoundingClientRect();
    return [bottom - size - 8, top + 6];
  }).flat();
  const corners = decorated ? [floor - size * 1.6, floor] : [floor, floor - 76];
  for (const y of [...edges, ...corners, 100]) {
    if (y < 86 || y > floor) continue;
    const right = width - size - 12 - (scrollY > 10 && y > floor - 64 ? 72 : 0);
    for (const distance of [size, 0]) {
      const x = right - distance;
      if (clear(x, y, distance)) return { x, y, distance };
      if (y < floor - 104 && clear(12, y, distance)) return { x: 12, y, distance };
    }
  }
}

export default function VirtualPet() {
  const { active } = useSeasonalTheme();
  const decorated = active === "halloween" || active === "christmas";
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [hidden, setHidden] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const happy = useRef(0);

  useEffect(() => {
    const pet = stage.current;
    if (!pet) return;
    const audio = document.querySelector<HTMLAudioElement>("#background-music");
    let settle = 0, sleep = 0;
    let leap: Animation | undefined;

    const place = () => {
      const edge = findEdge(pet.offsetWidth, decorated);
      if (!edge || document.hidden) return;
      pet.style.left = edge.x + "px";
      pet.style.top = edge.y + "px";
      pet.style.setProperty("--walk", edge.distance + "px");
      pet.toggleAttribute("data-walk", edge.distance > 0);
      pet.toggleAttribute("data-ready", true);
    };

    const move = () => {
      leap?.cancel();
      pet.removeAttribute("data-ready");
      clearTimeout(settle);
      if (!document.hidden) {
        wake();
        settle = window.setTimeout(place, 150);
      }
    };

    const wake = () => {
      pet.removeAttribute("data-asleep");
      clearTimeout(sleep);
      sleep = window.setTimeout(() => pet.toggleAttribute("data-asleep", true), 18000);
    };

    const look = (event: PointerEvent) => {
      wake();
      if (reduced || event.pointerType !== "mouse" || !pet.hasAttribute("data-ready")) return;
      const { x, y, width } = pet.firstElementChild!.getBoundingClientRect();
      const turn = (delta: number) => Math.round(Math.max(-24, Math.min(24, delta / 8))) + "deg";
      pet.style.setProperty("--yaw", turn(event.clientX - x - width / 2));
      pet.style.setProperty("--pitch", turn(y + width / 2 - event.clientY));
    };

    const syncMusic = () => {
      pet.toggleAttribute("data-dancing", !!audio && !audio.paused && !audio.error);
      wake();
    };

    const jump = () => {
      if (document.hidden || innerWidth < 768 ||
          !pet.matches("[data-ready]:not(:hover, :focus-within, [data-asleep], [data-dancing])") ||
          !pet.firstElementChild?.checkVisibility()) return;
      const { x, y } = pet.getBoundingClientRect();
      const perch = `translate(${150 - x}px, ${-8 - y}px) scale(.72)`;
      pet.toggleAttribute("data-jumping", true);
      leap = pet.animate([
        { transform: "none", pointerEvents: "none", easing: "ease-out" },
        { offset: .18, transform: perch, pointerEvents: "none" },
        { offset: .19, transform: perch, pointerEvents: "auto" },
        { offset: .81, transform: perch, pointerEvents: "auto" },
        { offset: .82, transform: perch, pointerEvents: "none", easing: "ease-in" },
        { transform: "none", pointerEvents: "none" },
      ], 4000);
      leap.onfinish = leap.oncancel = () => pet.removeAttribute("data-jumping");
    };

    const timer = reduced ? 0 : window.setInterval(jump, 10000);
    const observer = new ResizeObserver(move);
    observer.observe(document.querySelector("main")!);
    syncMusic();
    audio?.addEventListener("play", syncMusic);
    audio?.addEventListener("pause", syncMusic);
    audio?.addEventListener("error", syncMusic);
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    document.addEventListener("visibilitychange", move);
    return () => {
      clearTimeout(happy.current);
      pet.removeAttribute("data-happy");
      clearTimeout(settle);
      clearTimeout(sleep);
      clearInterval(timer);
      leap?.cancel();
      observer.disconnect();
      audio?.removeEventListener("play", syncMusic);
      audio?.removeEventListener("pause", syncMusic);
      audio?.removeEventListener("error", syncMusic);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      window.removeEventListener("scroll", move);
      window.removeEventListener("resize", move);
      document.removeEventListener("visibilitychange", move);
    };
  }, [hidden, reduced, decorated]);

  if (hidden) return null;
  function stroke() {
    stage.current?.toggleAttribute("data-happy", true);
    clearTimeout(happy.current);
    happy.current = window.setTimeout(() => stage.current?.removeAttribute("data-happy"), 1800);
  }

  return (
    <div ref={stage} className={styles.stage} data-season={active}
      onKeyDown={event => { if (event.key === "Escape") setHidden(true); }}>
      <div className={styles.walker}>
        <button type="button" className={styles.pet} aria-label="Pet the cat" onClick={stroke}>
          <span aria-hidden="true" className={styles.cat}>
            <span className={styles.tail} />
            <span className={styles.body} />
            <span className={styles.paw} />
            <span className={styles.paw} />
            <span className={styles.head}>
              <span className={styles.ear} />
              <span className={styles.ear} />
              <span className={styles.face}>
                <span className={styles.eye} />
                <span className={styles.eye} />
                <svg viewBox="0 0 24 14" className={styles.muzzle}>
                  <path d="M2 6q4 9 10 1 6 8 10-1" fill="none" stroke="#632f2c" strokeLinecap="round" strokeWidth="2" />
                  <path d="M7 2Q12 0 17 2Q14 8 12 8Q9 8 7 2" fill="#a63e44" />
                </svg>
              </span>
              <span className={styles.charm}>{charms[active]}</span>
            </span>
          </span>
        </button>
        <button type="button" className={styles.hide} aria-label="Hide cat" onClick={() => setHidden(true)}>
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}
