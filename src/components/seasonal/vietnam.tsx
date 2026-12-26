"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Celebration from "./celebration";
import Drift from "./drift";
import styles from "./vietnam.module.css";

const wishes = [
  "Here’s to the people who make Vietnam feel like home.",
  "May peace be part of every childhood.",
  "Here’s to the hands that build our country every day.",
  "May every journey home end with a seat at the table.",
  "I hope you get to show someone your favourite corner of Vietnam.",
  "May we leave a kinder country for the next generation.",
];

export default function Vietnam() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  return (
    <Celebration
      className={styles.scene}
      scene={<Drift className={styles.star} />}
      fireworks={true}
      wish={wish}
      greeting={<><Star size={16} aria-hidden="true" />Proudly Vietnamese</>}
    >
      <div aria-hidden="true" className={styles.hat} />
    </Celebration>
  );
}
