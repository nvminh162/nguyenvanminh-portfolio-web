import { motion } from "motion/react";
import Link from "next/link";
import styles from "./style.module.scss";
import { blur, translate } from "../../anim";
import { Link as LinkType } from "@/types";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { JSX, useState } from "react";

interface SelectedLink {
  isActive: boolean;
  index: number;
}

interface BodyProps {
  links: LinkType[];
  selectedLink: SelectedLink;
  setSelectedLink: (selectedLink: SelectedLink) => void;
  setIsActive: (isActive: boolean) => void;
}

export default function Body({
  links,
  selectedLink,
  setSelectedLink,
  setIsActive,
}: BodyProps) {
  const pathname = usePathname();
  const SectionLink = pathname === "/" ? "a" : Link;
  const [hash] = useState(() => typeof window === "undefined" ? "" : window.location.hash);
  const currentHref = hash === "#hero" ? pathname : pathname + hash;

  const getChars = (word: string) => {
    const chars: JSX.Element[] = [];
    word.split("").forEach((char, i) => {
      chars.push(
        <motion.span
          className="pointer-events-none"
          custom={[i * 0.02, (word.length - i) * 0.01]}
          variants={translate}
          initial="initial"
          animate="enter"
          exit="exit"
          key={char + i}
        >
          {char}
        </motion.span>
      );
    });
    return chars;
  };

  return (
    <div className={cn(styles.body, "flex flex-col items-end md:flex-row")}>
      {links.map((link, index) => {
        const { title, href, target } = link;
        const section = href === "/" ? "#hero" : href.replace(/^\/#/, "#");

        return (
          <SectionLink
            key={`l_${index}`}
            href={pathname === "/" ? section : href}
            target={target}
            aria-label={title}
            aria-current={currentHref === href ? "location" : undefined}
            onClick={() => setIsActive(false)}
            onFocus={() => setSelectedLink({ isActive: true, index })}
            onBlur={() => setSelectedLink({ isActive: false, index })}
            className="cursor-can-hover rounded-lg"
          >
            <motion.p
              className={cn(
                "rounded-lg",
                currentHref !== href ? "text-muted-foreground" : "underline"
              )}
              onMouseOver={() => setSelectedLink({ isActive: true, index })}
              onMouseLeave={() => setSelectedLink({ isActive: false, index })}
              variants={blur}
              animate={
                selectedLink.isActive && selectedLink.index !== index
                  ? "open"
                  : "closed"
              }
            >
              {getChars(title)}
            </motion.p>
          </SectionLink>
        );
      })}
    </div>
  );
}
