"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { CakeSlice } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import Celebration from "./celebration";
import Drift from "./drift";
import styles from "./birthday.module.css";

const wishes = [
  "Thanks for celebrating with me. The next slice is yours!",
  "I saved you a slice. Thanks for making my day!",
  "One wish for me, one for you. I hope yours comes true.",
  "Here’s to another year of building things I love.",
  "I’m glad you stopped by for my birthday. Thank you!",
  "My wish? More time with the people who make me laugh.",
];

function BirthdayBurst() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const fire = confetti.create(canvas.current!, { resize: true, disableForReducedMotion: true });
    for (const x of [.08, .92]) {
      fire({
        origin: { x, y: .75 },
        angle: x < .5 ? 65 : 115,
        particleCount: window.innerWidth < 768 ? 45 : 95,
        spread: 68,
        startVelocity: 54,
        colors: ["#ffe19a", "#47ded7", "#ab82ff", "#ff709c", "#66adff"],
      });
    }
    return () => fire.reset();
  }, []);
  return <canvas ref={canvas} className="absolute inset-0 size-full" />;
}

export default function Birthday() {
  const [wish, setWish] = useState<string | null>(null);
  const lit = wish === null;
  const motion = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const action = lit ? "Blow out the candles" : "Relight the candles";

  function toggleCandles() {
    setWish(lit ? wishes[Math.floor(Math.random() * wishes.length)] : null);
  }

  return (
    <Celebration
      className={styles.scene}
      scene={
        <>
          <div className={styles.balloons} />
          <div className={styles.balloons} />
          <Drift className={styles.confetti} />
          {!lit && motion && <BirthdayBurst />}
        </>
      }
      fireworks={false}
      wish={lit ? "It’s my birthday! Tap the cake to make a wish with me." : wish}
      greeting={<><CakeSlice size={16} aria-hidden="true" />Happy Birthday 16/02/2004</>}
    >
      <div aria-hidden="true" className={styles.hat} />
      <button type="button" className={styles.cake} aria-label={action} title={action} onClick={toggleCandles}>
        {lit && <span className={styles.flames} aria-hidden="true"><span /></span>}
      </button>
    </Celebration>
  );
}
