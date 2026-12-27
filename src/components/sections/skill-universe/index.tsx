"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useInView, useMotionValue } from "motion/react";
import { ArrowUpRight, MoveHorizontal, Orbit, Pause, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { logoPath } from "@/data/assets";
import { PROJECTS } from "@/data/projects";
import { orbits, planets, position } from "./planets";
import type { createRenderer } from "./renderer";
import styles from "./universe.module.css";

const projects = planets.map(planet => PROJECTS.filter(project => project.techIds.includes(planet.id)));

function projectCount(index: number) {
  const count = projects[index].length;
  return `${count} ${count === 1 ? "project" : "projects"}`;
}

export default function SkillUniverse() {
  const sky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const system = useRef<HTMLDivElement>(null);
  const targets = useRef<(HTMLButtonElement | null)[]>([]);
  const close = useRef<HTMLButtonElement>(null);
  const near = useInView(sky, { once: true, margin: "350px" });
  const visible = useInView(sky);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [renderer, setRenderer] = useState<ReturnType<typeof createRenderer>>();
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const angle = useMotionValue(0);
  const drag = useRef<{ start: number; angle: number; moved: boolean } | null>(null);
  const moving = visible && !paused && !reduced && hovered === null && selected === null;

  useEffect(() => {
    if (!near) return;
    const surface = canvas.current!;
    let view: ReturnType<typeof createRenderer>;
    let disposed = false;
    import("./renderer").then(({ createRenderer }) => {
      if (disposed) return;
      view = createRenderer(surface);
      setRenderer(view);
    }).catch(() => {
      // The HTML planets and project links also work without WebGL.
    });
    return () => {
      disposed = true;
      view?.dispose();
    };
  }, [near]);

  useEffect(() => {
    const stage = sky.current!;
    const track = system.current!;
    let width = 0, height = 0, rx = 0, ry = 0;
    let frame = 0;
    let last = performance.now();
    const start = last;
    let progress = selected !== null && !reduced ? 0 : 1;

    // The keyboard targets and the WebGL meshes share the same screen coordinates.
    function draw() {
      const small = width < 540;
      for (const [i, planet] of planets.entries()) {
        const point = position(i, angle.get());
        const focused = i === selected;
        if (selected !== null && !focused) {
          renderer?.place(i, 0, 0, 0, false);
          continue;
        }
        let x = point.x * rx;
        let y = point.y * ry;
        let radius = (small ? 13 : 20) * planet.size * (1 + point.y * 0.16);
        if (focused) {
          x += ((small ? 0 : -width * 0.24) - x) * progress;
          y += ((small ? -height * 0.35 : 0) - y) * progress;
          radius += ((small ? 42 : Math.min(94, width * 0.115)) - radius) * progress;
        }
        const target = targets.current[i]!;
        target.style.transform = `translate3d(${x}px,${y}px,0)`;
        target.style.setProperty("--diameter", `${radius * 2}px`);
        renderer?.place(i, x, y, radius, focused);
      }
      renderer?.draw();
    }

    function tick(now: number) {
      const elapsed = now - last;
      if (moving && !drag.current && elapsed >= 32) {
        angle.set(angle.get() + Math.min(elapsed, 70) * 0.000045);
        last = now;
      }
      if (progress < 1) {
        progress = 1 - Math.max(0, 1 - (now - start) / 420) ** 3;
        draw();
      }
      if (moving || progress < 1) frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      rx = track.clientWidth / 2;
      ry = track.clientHeight / 2;
      renderer?.resize(width, height);
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const unsubscribe = angle.on("change", draw);
    if (moving || progress < 1) frame = requestAnimationFrame(tick);
    if (selected !== null) close.current?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [angle, moving, reduced, renderer, selected]);

  function rotate(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || !event.isPrimary) return;
    const dx = event.clientX - gesture.start;
    if (Math.abs(dx) < 5 && !gesture.moved) return;
    gesture.moved = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    angle.set(gesture.angle + dx * 0.009);
  }

  function back(restoreFocus = true) {
    if (selected === null) return;
    const target = targets.current[selected];
    setSelected(null);
    setHovered(null);
    if (restoreFocus) requestAnimationFrame(() => target?.focus({ preventScroll: true }));
  }

  const current = selected === null ? null : planets[selected];
  return (
    <div className={styles.panel} role="region" aria-label="Skill Universe"
      onKeyDown={event => { if (event.key === "Escape") back(); }}>
      <div className={styles.toolbar}>
        <h3><Orbit size={20} aria-hidden /> Skill Universe</h3>
        {current ? (
          <Button ref={close} variant="ghost" size="sm" onClick={event => back(event.detail === 0)}>
            <X size={16} aria-hidden /> Back
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="icon" aria-label="Reset orbits" title="Reset orbits" onClick={() => angle.set(0)}>
              <RotateCcw size={16} aria-hidden />
            </Button>
            {!reduced && (
              <Button variant="ghost" size="icon" aria-label={paused ? "Play orbits" : "Pause orbits"}
                title={paused ? "Play orbits" : "Pause orbits"} onClick={() => setPaused(!paused)}>
                {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
              </Button>
            )}
          </>
        )}
      </div>
      <div ref={sky} className={styles.sky} data-detail={!!current} data-webgl={!!renderer}
        onPointerDown={event => {
          if (!current && event.button === 0 && event.isPrimary) {
            drag.current = { start: event.clientX, angle: angle.get(), moved: false };
          }
        }}
        onPointerMove={rotate}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={() => { drag.current = null; }}>
        <div ref={system} className={styles.system} aria-hidden="true">
          {orbits.map(radius => <div key={radius} className={styles.orbit} style={{ inset: `${(1 - radius) * 50}%` }} />)}
          <div className={styles.sun}>
            <svg viewBox="0 0 216 98"><path d={logoPath} fill="currentColor" /></svg>
          </div>
        </div>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        {planets.map((planet, index) => (
          <button
            key={planet.id}
            type="button"
            ref={element => { targets.current[index] = element; }}
            className={styles.planet}
            style={{ "--tint": planet.color } as CSSProperties}
            aria-label={planet.name}
            aria-hidden={!!current}
            disabled={!!current}
            hidden={!!current && index !== selected}
            onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(index); }}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            onClick={() => setSelected(index)}
          >
            <span>{planet.name}</span>
          </button>
        ))}
        {selected !== null && current && (
          <div className={styles.details} aria-live="polite">
            <div className={styles.category} style={{ color: current.color }}>{current.group}</div>
            <h4>{current.name}</h4>
            <p>Used in {projectCount(selected)}</p>
            {projects[selected].map(project => (
              <a key={project.id} aria-label={project.name} href={project.url} target="_blank" rel="noreferrer">
                {project.name}
                <small>{project.shortDescription}</small>
                <ArrowUpRight size={16} aria-hidden />
              </a>
            ))}
          </div>
        )}
      </div>
      {!current && (
        <div className={styles.hint}>
          {hovered === null ? <><MoveHorizontal size={16} aria-hidden /> Drag to rotate · Select a planet</> :
            <>{planets[hovered].group} · {projectCount(hovered)}</>}
        </div>
      )}
    </div>
  );
}
