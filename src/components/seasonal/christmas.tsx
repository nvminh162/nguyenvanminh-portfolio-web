"use client";

import { useState } from "react";
import { Snowflake } from "lucide-react";
import Celebration from "./celebration";
import Drift from "./drift";
import styles from "./christmas.module.css";

const wishes = [
  "I hope your favourite people are only a chair away.",
  "May the best gift this year be a little more time.",
  "I hope someone brings you tea before you ask.",
  "May you get a slow morning and a long, warm hug.",
  "Here’s to old friends and new traditions.",
  "May your holiday be full of stories worth retelling.",
  "I hope you get to put your phone down for a while.",
  "May there always be one more seat at your table.",
];

export default function Christmas() {
  const [wish] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  return (
    <Celebration
      className={styles.scene}
      scene={<Drift className={styles.flake} />}
      fireworks={false}
      wish={wish}
      greeting={<><Snowflake size={16} aria-hidden="true" />Merry Christmas</>}
    >
      <div aria-hidden="true" className={styles.santa} />
    </Celebration>
  );
}
