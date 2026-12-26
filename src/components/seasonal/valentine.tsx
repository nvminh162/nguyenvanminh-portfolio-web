"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import Celebration from "./celebration";
import styles from "./valentine.module.css";

const wishes = [
  "I hope someone saves you the last bite of dessert.",
  "May you find love in the little things today.",
  "I hope your favourite person calls just to say hi.",
  "May you feel as loved as you make others feel.",
  "Here’s to the friends who know your coffee order.",
  "I hope you get a hug that lasts a little longer.",
  "May someone send you a song that says it all.",
  "I hope you’re as kind to yourself as you are to others.",
];

function HeartTrail() {
  const trail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hearts = trail.current!.children;
    let index = 0;
    let last = 0;
    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse" || event.timeStamp - last < 55) return;
      last = event.timeStamp;
      const heart = hearts[index++ % hearts.length];
      const start = `translate(${event.clientX}px, ${event.clientY}px)`;
      heart.animate([
        { transform: start, opacity: .85 },
        { transform: `${start} translateY(-28px) rotate(25deg) scale(.35)`, opacity: 0 },
      ], 420);
    }
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, []);
  return (
    <div ref={trail} aria-hidden="true" className={styles.trail}>
      {Array.from({ length: 8 }, (_, i) => <Heart key={i} size={14} />)}
    </div>
  );
}

function FloatingHearts() {
  return Array.from({ length: 20 }, (_, i) => {
    const offset = 2 + (i * 7) % 11;
    const duration = 12 + i % 6;
    return (
      <Heart
        key={i}
        className={styles.heart}
        size={10 + (i * 9) % 24}
        style={{
          left: `${i % 2 ? 98 - offset : offset}%`,
          top: `var(--heart-start, ${(i * 13) % 95}%)`,
          animationDuration: `${duration}s`,
          animationDelay: `-${duration * ((i * 7) % 20) / 20}s`,
        }}
      />
    );
  });
}

export default function Valentine() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  const showTrail = useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)");
  return (
    <>
      <Celebration
        className={styles.scene}
        scene={<FloatingHearts />}
        fireworks={false}
        wish={wish}
        greeting={
          <>
            <Heart className={styles.badgeHeart} size={15} fill="currentColor" aria-hidden="true" />
            Happy Valentine’s Day
          </>
        }
      />
      {showTrail && <HeartTrail />}
    </>
  );
}
