"use client";

import { useState } from "react";
import { lunarNewYearDisplay } from "./calendar";
import Celebration from "./celebration";
import styles from "./lunar-new-year.module.css";

const wishes = [
  "May every road home end in a kitchen full of laughter.",
  "May your first visitor bring a year of good news.",
  "I hope you get one more story out of every family meal.",
  "May your luck last longer than the blossoms.",
  "Here’s to long lunches and short trips home.",
  "May the people you miss have a seat at your table.",
  "Here’s to more time with your favourite people.",
  "May your spring plans blossom into something you love.",
];

function SpringScene() {
  return (
    <>
      <div className={styles.lantern} />
      <div className={styles.lantern} />
      {Array.from({ length: 24 }, (_, i) => (
        <div
          key={i}
          className={styles.falling}
          style={{
            left: `${i % 2 ? 97 - (i * 7) % 23 : 2 + (i * 7) % 23}%`,
            animationDuration: `${10 + i % 7}s`,
            animationDelay: `-${(i * 3.7) % (10 + i % 7)}s`,
          }}
        />
      ))}
    </>
  );
}

export default function LunarNewYear({ midnight }: { midnight: number }) {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  const { year, animal, firstDay } = lunarNewYearDisplay(midnight - 1);

  return (
    <Celebration
      className={styles.scene}
      scene={<SpringScene />}
      fireworks={firstDay}
      wish={firstDay ? "Happy Lunar New Year! May your home be filled with joy." : wish}
      greeting={`Tết ${year} · Year of the ${animal}`}
    >
      <div aria-hidden="true" className={styles.headdress} />
    </Celebration>
  );
}
