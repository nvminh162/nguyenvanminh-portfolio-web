"use client";

import { useState } from "react";
import { Moon } from "lucide-react";
import Celebration from "./celebration";
import styles from "./mid-autumn.module.css";

const wishes = [
  "May the moon find everyone you love a little closer tonight.",
  "I hope someone saves your favourite slice of mooncake.",
  "Here’s to lantern walks that last past bedtime.",
  "May your table be full and your tea stay warm.",
  "We can share the same moon from miles apart.",
  "I hope you have a quiet moment to look up tonight.",
];

export default function MidAutumn() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  return (
    <Celebration
      className={styles.scene}
      scene={
        <>
          <div className={styles.moon} />
          <div className={styles.lantern} />
          <div className={styles.star} />
        </>
      }
      fireworks={false}
      wish={wish}
      greeting={<><Moon size={16} aria-hidden="true" />Happy Mid-Autumn Festival</>}
    >
      <div aria-hidden="true" className={styles.ears} />
      <div aria-hidden="true" className={styles.rabbit} />
    </Celebration>
  );
}
