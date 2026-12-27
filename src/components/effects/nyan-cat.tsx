"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type Cat = { id: number; y: string };

export default function NyanCat() {
  const [cats, setCats] = useState<Cat[]>([]);
  const nextId = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "n" || event.repeat || event.isComposing || event.defaultPrevented ||
          event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.target instanceof Element &&
          event.target.closest("input, textarea, select, [contenteditable], [role=textbox]")) return;
      const cat = { id: nextId.current++, y: `${Math.random() * 100}vh` };
      setCats(previous => [...previous, cat]);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reducedMotion]);

  return (
    <div aria-hidden="true" className="fixed inset-0 overflow-hidden -z-1 pointer-events-none">
      {cats.length > 0 && <div className="absolute top-16">{cats.length}</div>}
      {cats.map(cat => (
        <motion.div
          key={cat.id}
          initial={{ x: "-20vw", y: cat.y }}
          animate={{ x: "100vw" }}
          transition={{ duration: 5, ease: "linear" }}
          onAnimationComplete={() => setCats(current => current.filter(item => item.id !== cat.id))}
          className="absolute inset-0"
        >
          <Image src="/assets/nyan-cat.gif" alt="Nyan Cat" width={160} height={160} className="h-40 w-auto" unoptimized />
        </motion.div>
      ))}
    </div>
  );
}
