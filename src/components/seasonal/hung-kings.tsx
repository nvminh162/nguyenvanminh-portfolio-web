"use client";

import { createPortal } from "react-dom";
import { Sun } from "lucide-react";
import shared from "./celebration.module.css";
import styles from "./hung-kings.module.css";

function BronzeDrum() {
  return (
    <svg className={styles.drum} viewBox="-200 -200 400 400" fill="none" stroke="currentColor">
      {[28, 76, 81, 94, 100, 131, 136, 170, 176, 195].map(r => (
        <circle key={r} r={r} strokeWidth={r % 2 ? 3 : 1} />
      ))}
      <circle r="87" strokeWidth="7" strokeDasharray="2 4" />
      <circle r="186" strokeWidth="6" strokeDasharray="1 9" strokeLinecap="round" />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 15})`}>
          {i % 2 === 0 && <path d="M-8 -29L0 -74 8 -29Z" fill="currentColor" />}
          <path d="M-15 -103L0 -128 15 -103ZM-8 -106L0 -119 8 -106Z" strokeWidth="2" />
          <path d="M-20 -144H14V-162H-9V-152H2" strokeWidth="4" />
        </g>
      ))}
      <circle r="21" fill="currentColor" />
    </svg>
  );
}

export default function HungKings() {
  const main = document.querySelector("main");
  if (!main) return null;
  const portrait = main.querySelector("#portrait-frame");
  return (
    <>
      {createPortal(
        <div aria-hidden="true" className={`${shared.scene} ${styles.scene}`}>
          <BronzeDrum />
          <BronzeDrum />
          <div className={styles.bird} />
          <div className={styles.bird} />
        </div>,
        main
      )}
      {portrait && createPortal(
        <div className={`${shared.greeting} ${styles.badge}`}>
          <Sun size={16} aria-hidden="true" />
          Hung Kings Festival
        </div>,
        portrait
      )}
    </>
  );
}
