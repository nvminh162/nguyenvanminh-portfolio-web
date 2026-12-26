import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./celebration.module.css";

export function Firework({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={`${styles.firework} ${className}`} viewBox="-56 -56 112 112">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`} stroke="currentColor" strokeLinecap="round">
          <path d="M0 -7V-18 M0 -22V-39 M0 -45V-47" strokeWidth="1.3" />
          <path d="M2 -12L5 -28 M6 -33L6.2 -34 M5 -14L8 -22" opacity=".7" />
          <circle cx="14" cy="-36" r=".8" />
        </g>
      ))}
      <circle r="3" fill="currentColor" />
    </svg>
  );
}

type CelebrationProps = {
  className: string;
  scene: ReactNode;
  fireworks: boolean;
  wish: string;
  greeting: ReactNode;
  children?: ReactNode;
};

export default function Celebration({ className, scene, fireworks, wish, greeting, children }: CelebrationProps) {
  const portrait = document.getElementById("portrait-frame");
  const main = portrait?.closest("main");
  if (!portrait || !main) return null;

  return (
    <>
      {createPortal(
        <div className={`${styles.scene} ${className}`} aria-hidden="true">
          {scene}
          {fireworks && (
            <>
              <Firework className={styles.leftBurst} />
              <Firework className={styles.rightBurst} />
            </>
          )}
        </div>,
        main
      )}
      {createPortal(
        <>
          <div aria-hidden="true" className={styles.halo} />
          {children}
          <p className={styles.wish} aria-live="polite">{wish}</p>
          <div className={styles.greeting}>{greeting}</div>
        </>,
        portrait
      )}
    </>
  );
}
