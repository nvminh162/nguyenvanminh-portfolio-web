"use client";

import { useEffect, useRef, useState } from "react";
import { Flower2 } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import Celebration from "./celebration";
import styles from "./womens-day.module.css";

const wishes = [
  "May your ideas get the room they deserve.",
  "Here’s to the women who made room for us.",
  "May you hear your name when the credit is given.",
  "I hope you get to celebrate a win of your own today.",
  "May the next door you open stay open for others.",
  "Here’s to the women who taught us to speak up.",
  "May you get the same care you give so freely.",
  "I hope you get time for the dream you keep putting off.",
];

function Bloom() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const flower = ref.current!;
    function bloom(event: MouseEvent) {
      if (!event.detail || !(event.target instanceof Element)) return;
      if (event.target.closest("a, button, input, textarea, select, [role=menu], [role=dialog]")) return;
      flower.style.left = `${event.clientX}px`;
      flower.style.top = `${event.clientY}px`;
      flower.getAnimations().forEach(animation => animation.cancel());
      flower.animate([
        { transform: "translateY(0) rotate(-30deg) scale(.15)", opacity: 0 },
        { transform: "translateY(-48px) rotate(0deg) scale(1)", opacity: 1, offset: .4 },
        { transform: "translateY(-72px) rotate(12deg) scale(1.2)", opacity: 0 },
      ], 900);
    }
    window.addEventListener("click", bloom);
    return () => window.removeEventListener("click", bloom);
  }, []);
  return <div ref={ref} className={styles.bloom} />;
}

function Petals() {
  return Array.from({ length: 24 }, (_, i) => {
    const offset = 1 + (i * 7) % 15;
    const duration = 9 + i % 7;
    return (
      <div
        key={i}
        className={styles.petal}
        style={{
          left: `${i % 2 ? 97 - offset : offset}%`,
          animationDuration: `${duration}s`,
          animationDelay: `-${duration * ((i * 7) % 24) / 24}s`,
        }}
      />
    );
  });
}

export default function WomensDay() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  const motion = useMediaQuery("(prefers-reduced-motion: no-preference)");
  return (
    <Celebration
      className={styles.scene}
      scene={motion && <><Petals /><Bloom /></>}
      fireworks={false}
      wish={wish}
      greeting={<><Flower2 size={16} aria-hidden="true" />Happy Women’s Day</>}
    >
      <div aria-hidden="true" className={styles.crown} />
    </Celebration>
  );
}
