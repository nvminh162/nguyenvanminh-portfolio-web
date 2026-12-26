"use client";

import { useState } from "react";
import { Fish } from "lucide-react";
import Celebration from "./celebration";
import Drift from "./drift";
import styles from "./april-fools.module.css";

const jokes = [
  "My rubber duck took the day off. Meet the new debugger.",
  "I asked for a bigger screen. They sent an aquarium.",
  "My code is running swimmingly. The fish wrote it.",
  "This fish knows three languages. They’re all C.",
  "I hired a school of fish. Now we have too many tabs.",
  "The fish just fixed a bug. Apparently it was lunch.",
];

export default function AprilFools() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * jokes.length));
  return (
    <Celebration
      className={styles.scene}
      scene={<><Drift className={styles.bubble} /><div className={styles.swimmer} /><div className={styles.swimmer} /></>}
      fireworks={false}
      wish={jokes[index]}
      greeting={<><Fish size={17} aria-hidden="true" />April Fools’ Day</>}
    >
      <button
        type="button"
        className={styles.fish}
        aria-label="Tell another fish joke"
        title="Tell another fish joke"
        onClick={() => setIndex((index + 1) % jokes.length)}
      />
    </Celebration>
  );
}
