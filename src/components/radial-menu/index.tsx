'use client';

import { useState, useEffect, useRef } from 'react';
import { reactionIndex } from './gesture';
import confetti from 'canvas-confetti';
import { RadialMenuPresentational } from './radial-menu-presentational';
import { Shockwave, ShockwaveData } from './shockwave';
import { MenuItem, Position } from './types';
import { useSounds } from '@/hooks/use-sounds';
import { RightClickHint } from './right-click-hint';

const MENU_ITEMS: MenuItem[] = [
  { id: 'love', emoji: '❤️', label: 'Love', color: '#ef4444' },
  { id: 'laugh', emoji: '😂', label: 'Haha', color: '#fbbf24' },
  { id: 'wow', emoji: '😮', label: 'Wow', color: '#3b82f6' },
  { id: 'sad', emoji: '😢', label: 'Sad', color: '#60a5fa' },
  { id: 'angry', emoji: '😡', label: 'Angry', color: '#f97316' },
  { id: 'fire', emoji: '🔥', label: 'Lit', color: '#f59e0b' },
];

const DEAD_ZONE = 20;
const MAX_INTENSITY_DIST = 500;
const COOLDOWN_MS = 2000; // 2s cooldown after high-intensity burst
const COOLDOWN_THRESHOLD = 0.7; // only trigger cooldown above this intensity
const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [contenteditable], img, video, audio, [data-radix-popper-content-wrapper], [data-radix-popper-content-wrapper] *';

function fireConfetti(position: Position, emoji: string, intensity: number) {
  const burstCount = Math.round(2 + intensity * 8);
  const particlesPerBurst = Math.round(5 + intensity * 25);
  const x = position.x / window.innerWidth;
  const y = position.y / window.innerHeight;
  for (let i = 0; i < burstCount; i++) {
    const scalar = 1.5 + Math.random() * (3 + intensity * 4);
    const emojiShape = confetti.shapeFromText({ text: emoji, scalar });
    confetti({
      particleCount: particlesPerBurst,
      spread: 40 + intensity * 80 + Math.random() * 20,
      origin: { x, y },
      shapes: [emojiShape],
      scalar,
      disableForReducedMotion: true,
      zIndex: 9999,
      startVelocity: 15 + intensity * 30 + Math.random() * 10,
      gravity: 0.6 + Math.random() * 0.4,
      drift: (Math.random() - 0.5) * (0.3 + intensity * 0.7),
    });
  }
}

export default function RadialMenu({ items = MENU_ITEMS }: { items?: MenuItem[] }) {
  const { playConfettiSound, startChargeTone, updateChargeTone, stopChargeTone } = useSounds();
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [shockwaves, setShockwaves] = useState<ShockwaveData[]>([]);
  const [cooldownEnd, setCooldownEnd] = useState(0);
  const intensity = useRef(0);
  const cooldownUntil = useRef(0);
  const waveId = useRef(0);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(timer => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!cooldownEnd) return;
    const timer = window.setTimeout(() => setCooldownEnd(0), cooldownEnd - Date.now());
    return () => window.clearTimeout(timer);
  }, [cooldownEnd]);

  useEffect(() => {
    let origin: Position | null = null;
    let selected: number | null = null;
    let blocked = false;

    function cancel() {
      if (!origin) return;
      origin = null;
      selected = null;
      intensity.current = 0;
      stopChargeTone();
      setOpen(false);
      setActiveIndex(null);
    }

    function start(event: MouseEvent) {
      if (event.button !== 2 || !(event.target instanceof Element) ||
          event.target.closest(INTERACTIVE_SELECTOR)) return;
      origin = { x: event.clientX, y: event.clientY };
      blocked = Date.now() < cooldownUntil.current;
      setPosition(origin);
      setOpen(true);
      setDisabled(blocked);
      if (!blocked) startChargeTone();
    }

    function move(event: MouseEvent) {
      if (!origin || blocked) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;
      const distance = Math.hypot(dx, dy);
      const pull = (distance - DEAD_ZONE) / (MAX_INTENSITY_DIST - DEAD_ZONE);
      intensity.current = Math.min(1, Math.max(0, pull));
      updateChargeTone(intensity.current);
      const next = distance < DEAD_ZONE ? null : reactionIndex(dx, dy, items.length);
      if (selected !== next) {
        selected = next;
        setActiveIndex(next);
      }
    }

    function release(event: MouseEvent) {
      if (event.button !== 2 || !origin) return;
      const item = selected === null ? null : items[selected];
      const strength = intensity.current;
      cancel();
      if (!item || blocked) return;
      const point = { x: event.clientX, y: event.clientY };
      void playConfettiSound(strength);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        fireConfetti(point, item.emoji, strength);
        const wave = { ...point, id: String(++waveId.current), color: item.color, emoji: item.emoji, intensity: strength };
        setShockwaves(previous => [...previous, wave]);
        const timer = window.setTimeout(() => {
          setShockwaves(previous => previous.filter(w => w !== wave));
          timers.current.delete(timer);
        }, 1600);
        timers.current.add(timer);
      }
      if (strength >= COOLDOWN_THRESHOLD) {
        cooldownUntil.current = Date.now() + Math.round(COOLDOWN_MS * strength);
        setCooldownEnd(cooldownUntil.current);
      }
    }

    function contextMenu(event: MouseEvent) {
      if (event.button === 2 && event.target instanceof Element && !event.target.closest(INTERACTIVE_SELECTOR)) {
        event.preventDefault();
      }
    }

    document.addEventListener("mousedown", start);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", release);
    document.addEventListener("contextmenu", contextMenu);
    document.addEventListener("visibilitychange", cancel);
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      document.removeEventListener("mousedown", start);
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", release);
      document.removeEventListener("contextmenu", contextMenu);
      document.removeEventListener("visibilitychange", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, [items, playConfettiSound, startChargeTone, updateChargeTone, stopChargeTone]);

  return (
    <>
      <RadialMenuPresentational
        isOpen={open}
        disabled={disabled}
        position={position}
        items={items}
        activeIndex={activeIndex}
        intensityRef={intensity}
        cooldownEnd={cooldownEnd}
      />
      {shockwaves.map(wave => <Shockwave key={wave.id} data={wave} />)}
      <RightClickHint emoji={items[3].emoji} />
    </>
  );
}
