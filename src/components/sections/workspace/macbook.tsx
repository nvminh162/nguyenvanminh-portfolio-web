"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CodeXml, Columns2, SquareTerminal } from "lucide-react";
import { appleLogoPath } from "@/data/assets";
import { contact } from "@/data/contact";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Editor, sample, Terminal } from "./developer-tools";
import { clock, useMinute } from "./use-minute";
import styles from "./macbook.module.css";

const views = [
  { name: "Code", icon: CodeXml },
  { name: "Split", icon: Columns2 },
  { name: "Terminal", icon: SquareTerminal },
] as const;

export default function MacBook() {
  const [text, setText] = useState(sample);
  const [view, setView] = useState<(typeof views)[number]["name"]>("Split");
  const narrow = useMediaQuery("(max-width: 819px)");
  const current = narrow && view === "Split" ? "Code" : view;
  const panels = useRef<HTMLDivElement>(null);
  const now = useMinute();

  function run(line: string) {
    if (line === "cat profile.ts") return text;
    if (line === "code") {
      if (current === "Terminal") setView("Code");
      requestAnimationFrame(() => panels.current?.querySelector("textarea")?.focus({ preventScroll: true }));
      return "Opened profile.ts";
    }
  }

  return (
    <div className={styles.mac}>
      <div className={styles.bar}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={appleLogoPath} /></svg>
        <strong>MacBook</strong>
        <time title="Vietnam time">{clock.format(now)}</time>
      </div>
      <div className={styles.workbench}>
        <div className={styles.toolbar}>
          <div role="group" aria-label="Workspace layout">
            {views.map(({ name, icon: Icon }) => narrow && name === "Split" ? null : (
              <button key={name} type="button" aria-pressed={current === name} onClick={() => setView(name)}>
                <Icon size={16} aria-hidden />{name}
              </button>
            ))}
          </div>
          <a href={contact.social.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden /></a>
        </div>
        <div className={styles.panels} ref={panels}>
          <div hidden={current === "Terminal"}>
            <Editor text={text} setText={setText} />
          </div>
          <div hidden={current === "Code"}>
            <Terminal title="MacBook / Portfolio terminal" run={run}
              help="cat profile.ts — print your draft · code — focus the editor"
              shortcuts={["whoami", "skills", "projects", "cat profile.ts", "clear"]} />
          </div>
        </div>
      </div>
    </div>
  );
}
