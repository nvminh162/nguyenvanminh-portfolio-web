'use client';

import { useEffect, useState } from 'react';
import { MouseRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMediaQuery } from '@/hooks/use-media-query';

const STORAGE_KEY = 'radial-menu-hint-dismissed';
const gesture = { duration: 3, times: [0, 0.18, 0.5, 0.56, 0.82, 1], repeat: Infinity, repeatDelay: 3 };

export function RightClickHint({ emoji }: { emoji: string }) {
  const hasMouse = useMediaQuery('(min-width: 768px) and (any-pointer: fine)');
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!hasMouse || localStorage.getItem(STORAGE_KEY)) return;

    const show = setTimeout(() => setVisible(true), 10000);
    return () => clearTimeout(show);
  }, [hasMouse]);

  return (
    <AnimatePresence>
      {hasMouse && visible && (
        <motion.button
          type="button"
          onClick={() => {
            setVisible(false);
            localStorage.setItem(STORAGE_KEY, '1');
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed bottom-6 left-6 z-50 flex cursor-pointer items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/90 py-2 pl-2 pr-4 text-left font-sans text-white shadow-lg backdrop-blur-md hover:border-white/40 focus-visible:outline-2 focus-visible:outline-lime-400"
        >
          <span aria-hidden="true" className="relative grid size-14 place-items-center rounded-xl bg-white/5">
            <motion.span
              animate={reducedMotion ? undefined : {
                y: [-10, -10, 10, 10, -10, -10],
                scale: [1, 0.87, 0.87, 1, 1, 1],
              }}
              transition={gesture}
            >
              <MouseRight size={28} className="[&_circle]:fill-lime-300 [&_circle]:stroke-lime-300" />
            </motion.span>
            {!reducedMotion && [-1, 0, 1].map(direction => (
              <motion.span
                key={direction}
                className="absolute text-sm"
                initial={{ opacity: 0 }}
                animate={{
                  x: [0, 0, 0, 0, direction * 19, direction * 19],
                  y: [10, 10, 10, 10, direction ? -12 : -23, -23],
                  opacity: [0, 0, 0, 1, 1, 0],
                  scale: [0, 0, 0, 0.65, 1.15, 0],
                }}
                transition={gesture}
              >
                {emoji}
              </motion.span>
            ))}
          </span>
          <span className="text-sm leading-6">
            <span className="block font-semibold">Hold the right mouse button</span>
            <span className="block text-slate-300">Drag to an emoji, then release.</span>
          </span>
          <X aria-hidden="true" size={16} className="text-slate-300" />
          <span className="sr-only">Dismiss reaction tip</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
