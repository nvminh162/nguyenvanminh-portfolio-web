"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import styles from "./style.module.scss";
import { opacity, background } from "./anim";
import Nav from "./nav";
import BackgroundMusic from "./background-music";
import { cn } from "@/lib/utils";
import FunnyThemeToggle from "../theme/funny-theme-toggle";
import { Button } from "../ui/button";
import { config } from "@/data/config";
import { logoAssets } from "@/data/assets";
import { GitHubFollowersButton } from "../ui/shadcn-io/github-followers-button";
import Image from "next/image";
import { useTheme } from "next-themes";
import SeasonalSelector from "../seasonal/seasonal-selector";
import { usePathname } from "next/navigation";

const Header = () => {
  const [isActive, setIsActive] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { resolvedTheme } = useTheme();
  const isHome = usePathname() === "/";
  const HomeLink = isHome ? "a" : Link;
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const logoSrc = mounted && resolvedTheme === "light" ? logoAssets.light : logoAssets.dark;
  return (
    <motion.header
      onKeyDown={(event) => {
        if (event.key === "Escape" && isActive && !event.defaultPrevented) {
          setIsActive(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsActive(false);
      }}
      className={cn(
        styles.header,
        "transition-colors delay-100 duration-500 ease-in z-[1000]"
      )}
      style={{
        background: isActive ? "hsl(var(--background) / .8)" : "transparent",
      }}
      initial={{
        y: -80,
      }}
      animate={{
        y: 0,
      }}
      transition={{
        duration: 0.8,
      }}
    >
      <div className={cn(styles.bar, "flex items-center justify-between")}>
        <HomeLink onClick={() => setIsActive(false)} href={isHome ? "#hero" : "/"} className="flex items-center justify-center">
          <Image
            src={logoSrc}
            alt="Nguyen Van Minh home"
            width={180}
            height={180}
            className="h-11 w-auto max-[375px]:w-11 max-[375px]:object-cover md:h-[3.25rem]"
            loading="eager"
          />
        </HomeLink>

        <BackgroundMusic />
        {isHome && <SeasonalSelector />}
        <FunnyThemeToggle mounted={mounted} className="w-5 h-5 mr-2 md:mr-4 flex" />
        {config.githubUsername && (
          <GitHubFollowersButton
            username={config.githubUsername}
            className="mr-2 md:mr-4 max-[360px]:[&>div]:gap-1 max-[360px]:[&>div]:px-1.5"
          />
        )}
        <Button
          ref={menuButton}
          aria-label={isActive ? "Close menu" : "Open menu"}
          aria-expanded={isActive}
          aria-controls={isActive ? "site-navigation" : undefined}
          variant={"ghost"}
          onClick={() => setIsActive(!isActive)}
          className={cn(
            styles.el,
            "m-0 p-0 h-6 bg-transparent flex items-center justify-center"
          )}
        >
          <div className="relative hidden md:flex items-center">
            <motion.p
              variants={opacity}
              animate={!isActive ? "open" : "closed"}
            >
              Menu
            </motion.p>
            <motion.p variants={opacity} animate={isActive ? "open" : "closed"}>
              Close
            </motion.p>
          </div>
          <div
            className={`${styles.burger} ${isActive ? styles.burgerActive : ""
              }`}
          ></div>
        </Button>
      </div>
      <motion.div
        aria-hidden="true"
        onClick={() => setIsActive(false)}
        variants={background}
        initial="initial"
        animate={isActive ? "open" : "closed"}
        className={styles.background}
      ></motion.div>
      <AnimatePresence mode="wait">
        {isActive && <Nav setIsActive={setIsActive} />}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
