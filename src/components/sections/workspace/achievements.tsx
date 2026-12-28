"use client";

import { useCallback, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Cat, Check, Coffee, Laptop, LockKeyhole, Monitor, Smartphone, Timer, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import styles from "./achievements.module.css";

const badges = [
  { id: "cat", name: "Cat whisperer", hint: "Pet the kitten", icon: Cat, hue: 24 },
  { id: "cup", name: "Barista", hint: "Take a coffee break", icon: Coffee, hue: 342 },
  { id: "monitor", name: "Desk pilot", hint: "Open MinhOS", icon: Monitor, hue: 215 },
  { id: "laptop", name: "On the go", hint: "Open the MacBook", icon: Laptop, hue: 258 },
  { id: "phone", name: "Pocket guide", hint: "Open the iPhone", icon: Smartphone, hue: 172 },
  { id: "focus", name: "Deep work", hint: "Finish 25 min of focus", icon: Timer, hue: 42 },
] as const;
type BadgeId = typeof badges[number]["id"];
const storageKey = "portfolio:workspace-badges";

function read() {
  try {
    return localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

export function useAchievements() {
  const saved = useSyncExternalStore(subscribe, read, () => "").split(",");
  const [session, setSession] = useState<BadgeId[]>([]);
  const collected = badges.filter(({ id }) => session.includes(id) || saved.includes(id));
  const latest = badges.find(badge => badge.id === session.at(-1));

  const unlock = useCallback((id: BadgeId) => {
    const previous = read().split(",");
    if (previous.includes(id)) return;
    setSession(current => current.includes(id) ? current : [...current, id]);
    try {
      const earned = badges.filter(badge => badge.id === id || previous.includes(badge.id));
      localStorage.setItem(storageKey, earned.map(badge => badge.id).join(","));
    } catch {
      // Private browsing can limit this collection to the current page.
    }
  }, []);

  const achievements = (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" aria-label="Badges">
          <Trophy size={18} aria-hidden />
          Badges
          <span className={styles.count} key={latest?.id} data-new={!!latest}>
            {collected.length}/{badges.length}
          </span>
        </Button>
      </DialogTrigger>
      <span className="sr-only" aria-live="polite">{latest && `Badge unlocked. ${latest.name}.`}</span>
      <DialogContent className={styles.collection} data-lenis-prevent>
        <div>
          <DialogTitle className="text-xl">Workspace badges</DialogTitle>
          <DialogDescription className="mt-1">
            {collected.length === badges.length ? "Collection complete!" : `${collected.length} of ${badges.length} collected`}
          </DialogDescription>
        </div>
        <ul className={styles.shelf}>
          {badges.map(badge => {
            const unlocked = collected.includes(badge);
            const Status = unlocked ? Check : LockKeyhole;
            return (
              <li key={badge.id} data-unlocked={unlocked} style={{ "--hue": badge.hue } as CSSProperties}>
                <span className={styles.medal} aria-hidden>
                  <badge.icon size={26} />
                  <Status size={18} strokeWidth={3} />
                </span>
                <strong>{badge.name}</strong>
                <span className="sr-only">{unlocked ? "Collected" : "Locked"}</span>
                <small>{badge.hint}</small>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
  return { unlock, achievements };
}
