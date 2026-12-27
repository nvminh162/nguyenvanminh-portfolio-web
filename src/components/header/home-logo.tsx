import Link from "next/link";
import type { PointerEvent } from "react";
import { logoPath } from "@/data/assets";
import styles from "./home-logo.module.css";

function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch") return;
  // Measure the stationary link so the tilted mark never moves its own hit area.
  const link = event.currentTarget;
  const box = link.getBoundingClientRect();
  link.style.setProperty("--x", String((event.clientX - box.left) / box.width * 2 - 1));
  link.style.setProperty("--y", String((event.clientY - box.top) / box.height * 2 - 1));
}

function reset(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.removeProperty("--x");
  event.currentTarget.style.removeProperty("--y");
}

export default function HomeLogo({ isHome, onClick }: { isHome: boolean; onClick: () => void }) {
  const HomeLink = isHome ? "a" : Link;
  return (
    <HomeLink
      id="nvm-logo"
      href={isHome ? "#hero" : "/"}
      aria-label="Nguyen Van Minh home"
      className={styles.home}
      onClick={onClick}
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <svg viewBox="0 0 216 98" aria-hidden="true">
        <defs>
          <path id="nvm-mark" d={logoPath} pathLength="100" />
          <linearGradient id="nvm-metal" x2="0" y2="1">
            <stop stopColor="var(--shine)" />
            <stop offset=".42" stopColor="var(--face)" />
            <stop offset=".5" stopColor="var(--shade)" />
            <stop offset=".78" stopColor="var(--face)" />
            <stop offset="1" stopColor="var(--shine)" />
          </linearGradient>
          <clipPath id="nvm-cut"><use href="#nvm-mark" /></clipPath>
        </defs>
        <use href="#nvm-mark" className={styles.edge} />
        <use href="#nvm-mark" fill="url(#nvm-metal)" />
        <g clipPath="url(#nvm-cut)">
          <path className={styles.reflection} d="M112 -10h25L92 110H67Z M146 -10h7l-45 120h-7Z" />
        </g>
        <use href="#nvm-mark" className={styles.trace} />
      </svg>
    </HomeLink>
  );
}
