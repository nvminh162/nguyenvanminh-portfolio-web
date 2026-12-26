"use client";

import { useEffect, useRef, useState } from "react";
import { Ghost } from "lucide-react";
import Celebration from "./celebration";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./halloween.module.css";

const wishes = [
  "May your only bugs tonight be the ones in costume.",
  "I hope your favourite sweets survive the night.",
  "Here’s to ghost stories told with the lights off.",
  "May your coffee be strong and your ghosts friendly.",
  "I hope your next surprise comes wrapped in chocolate.",
  "Save a little magic for tomorrow morning.",
];

function Glow() {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)");
  useEffect(() => {
    if (!enabled) return;
    const glow = ref.current!;
    function move(event: PointerEvent) {
      if (event.pointerType === "mouse") {
        glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      }
    }
    function hide() {
      glow.style.transform = "";
    }
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, [enabled]);
  return enabled ? <div ref={ref} className={styles.glow} /> : null;
}

export default function Halloween() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  return (
    <Celebration
      className={styles.scene}
      scene={
        <>
          <div className={styles.bat} />
          <div className={styles.bat} />
          <div className={styles.bat} />
          <div className={styles.pumpkin} />
          <div className={styles.pumpkin} />
          <Glow />
        </>
      }
      fireworks={false}
      wish={wish}
      greeting={<><Ghost size={16} aria-hidden="true" />Happy Halloween</>}
    >
      <div aria-hidden="true" className={styles.witch} />
    </Celebration>
  );
}
