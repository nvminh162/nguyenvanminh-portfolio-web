"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { LocateFixed, MoveHorizontal, Send, ZoomIn, ZoomOut } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { createGlobe } from "./globe";
import styles from "./earth.module.css";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });

export default function Earth() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLTimeElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const near = useInView(canvas, { once: true, margin: "300px" });
  const visible = useInView(canvas);
  const centered = useInView(canvas, { amount: .6 });
  const { resolvedTheme } = useTheme();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [globe, setGlobe] = useState<Awaited<ReturnType<typeof createGlobe>>>();
  const [sent, setSent] = useState(false);
  const flying = sent && globe !== undefined && centered && !reduced;

  useEffect(() => {
    if (!near) return;
    const surface = canvas.current!, point = marker.current!;
    let view: typeof globe;
    let disposed = false;
    import("./globe").then(async ({ createGlobe }) => {
      if (disposed) return;
      view = await createGlobe(surface, point);
      if (disposed) view?.dispose();
      else setGlobe(view);
    }).catch(() => {
      if (!disposed) setGlobe(null);
    });
    return () => {
      disposed = true;
      view?.dispose();
    };
  }, [near]);

  useEffect(() => {
    if (!visible) return;
    let timer: number;
    function update() {
      time.current!.textContent = clock.format(new Date());
      timer = window.setTimeout(update, 60000 - Date.now() % 60000);
    }
    update();
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    function deliver() { setSent(!reduced); }
    window.addEventListener("portfolio:contact-sent", deliver);
    return () => window.removeEventListener("portfolio:contact-sent", deliver);
  }, [reduced]);

  useEffect(() => {
    if (visible && globe) {
      if (flying) globe.reset();
      return globe.show(resolvedTheme === "dark", reduced || flying);
    }
  }, [visible, globe, resolvedTheme, reduced, flying]);

  return (
    <figure className={styles.earth}>
      <div className={styles.stage} data-fallback={globe === null}>
        <canvas
          ref={canvas}
          tabIndex={globe ? 0 : -1}
          aria-label="Earth centred on Vietnam. Drag or use arrow keys to rotate. Press Home to return to Vietnam."
          onKeyDown={event => {
            if (!globe) return;
            const x = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
            const y = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
            if (!x && !y && event.key !== "Home") return;
            event.preventDefault();
            setSent(false);
            if (event.key === "Home") globe.reset();
            else globe.rotate(x * .22, y * .22);
          }}
          onPointerDown={event => {
            if (!globe || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={event => {
            if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const ratio = 4 / event.currentTarget.clientWidth;
            setSent(false);
            globe?.rotate((event.clientX - drag.current.x) * ratio, (event.clientY - drag.current.y) * ratio);
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}
        />
        <div className={styles.pin} ref={marker} aria-hidden>★</div>
        {flying && (
          <Send className={styles.plane} aria-hidden onAnimationEnd={() => setSent(false)} />
        )}
      </div>
      <figcaption className="flex items-center justify-center gap-2 text-base font-semibold">
        Vietnam
        <time ref={time} className="font-mono tabular-nums">--:--</time>
        <span className="text-sm font-normal text-muted-foreground">UTC+7</span>
      </figcaption>
      <div className={styles.tools}>
        {globe && (
          <>
            <span><MoveHorizontal size={16} aria-hidden /> Drag to rotate</span>
            <Button variant="ghost" size="icon" aria-label="Zoom out of Earth" title="Zoom out" onClick={() => globe.zoom(-.2)}>
              <ZoomOut size={17} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Zoom in on Earth" title="Zoom in" onClick={() => globe.zoom(.2)}>
              <ZoomIn size={17} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Return to Vietnam" title="Return to Vietnam" onClick={globe.reset}>
              <LocateFixed size={17} />
            </Button>
          </>
        )}
      </div>
    </figure>
  );
}
