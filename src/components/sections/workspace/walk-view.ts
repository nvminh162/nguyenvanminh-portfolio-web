import { MathUtils, PerspectiveCamera, Vector3, type WebGLRenderer } from "three";
import type { Model } from "./orbit-view";

export function walkView(root: HTMLElement, renderer: WebGLRenderer, model: Model, reduced: boolean, seated: boolean) {
  const canvas = renderer.domElement;
  root.querySelector("[data-scene]")!.append(canvas);
  const camera = new PerspectiveCamera(66, 1, .03, 24);
  if (seated) camera.position.set(.12, 3.42, .85);
  else camera.position.set(-.64, 3.84, 2.73);
  camera.rotation.order = "YXZ";
  camera.rotation.set(seated ? -.18 : -.25, seated ? 0 : -.12, 0);
  const markers = Array.from(root.querySelectorAll<HTMLElement>("[data-marker]"), el => ({
    el, point: new Vector3(...model.targets.get(el.dataset.marker!)!.center),
  }));
  const keys = new Set<string>();
  const point = new Vector3();
  let nearest: HTMLElement | undefined;
  let frame = 0, last = 0, time = 0, w = 0, h = 0;
  let drag: { x: number; y: number; id: number } | undefined;

  function look(dx: number, dy: number) {
    camera.rotation.y = MathUtils.clamp(camera.rotation.y + dx, -1.5, 1.65);
    camera.rotation.x = MathUtils.clamp(camera.rotation.x + dy, -1.26, .58);
  }

  function draw(now: number) {
    frame = 0;
    if (document.hidden || !w || !h) return;
    if (now - last < 30 && !reduced) return tick();
    const dt = Math.min(now - last, 64) / 1000;
    last = now;
    const direction = (positive: string, negative: string) => Number(keys.has(positive)) - Number(keys.has(negative));
    look(direction("arrowleft", "arrowright") * dt * 1.35, direction("arrowup", "arrowdown") * dt);
    const dx = direction("d", "a"), dz = direction("s", "w");
    const { position } = camera;
    if (!seated && (dx || dz)) {
      point.set(dx, 0, dz).setLength(dt * 1.72).applyQuaternion(camera.quaternion);
      // Bound the aisle between the desk, sideboard and Mac Studio stand. Slide along the chair.
      const x = MathUtils.clamp(position.x + point.x, -2.13, 2.15);
      const z = MathUtils.clamp(position.z + point.z, .27, 2.9);
      if (Math.abs(x - .61) > 1 || Math.abs(position.z - 1.42) > 1) position.x = x;
      if (Math.abs(position.x - .61) > 1 || Math.abs(z - 1.42) > 1) position.z = z;
    }
    camera.updateMatrixWorld();
    let best = .36;
    let next: HTMLElement | undefined;
    for (const { el, point: center } of markers) {
      point.copy(center).project(camera);
      const x = (1 + point.x) * w / 2, y = (1 - point.y) * h / 2;
      el.hidden = point.z > 1 || point.z < -1 || x < 22 || x > w - 22 || y < 22 || y > h - 22;
      if (el.hidden) continue;
      el.style.left = x + "px";
      el.style.top = y + "px";
      const score = Math.hypot(point.x, point.y);
      if (score < best) {
        next = el;
        best = score;
      }
    }
    if (next !== nearest) {
      nearest?.removeAttribute("data-nearest");
      nearest = next;
      nearest?.setAttribute("data-nearest", "");
    }
    if (!reduced) time += dt;
    model.animate(time, 0, reduced ? undefined : keys.values().next().value);
    renderer.render(model.scene, camera);
    if (!reduced || keys.size) tick();
  }
  function tick() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = w < h ? 78 : 63;
    camera.updateProjectionMatrix();
    const scale = Math.min(window.devicePixelRatio, 1.5, 1800 / Math.max(w, h));
    renderer.setSize(w * scale, h * scale, false);
    tick();
  });
  resize.observe(root);
  const events = new AbortController();
  const options = { signal: events.signal };
  const reset = () => { keys.clear(); drag = undefined; };
  window.addEventListener("blur", reset, options);
  window.addEventListener("keydown", event => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.isComposing ||
        event.defaultPrevented || document.querySelector('[role="menu"]')) return;
    const key = event.key.toLowerCase();
    if (key === "e" && !event.repeat && nearest) {
      if (nearest.dataset.marker === "calendar") {
        // Radix opens its trigger on Enter or pointerdown, not a synthetic click.
        nearest.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      } else nearest.click();
    }
    if (!["w","a","s","d","arrowleft","arrowright","arrowup","arrowdown"].includes(key)) return;
    event.preventDefault();
    keys.add(key);
    tick();
  }, options);
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()), options);
  document.addEventListener("visibilitychange", () => { reset(); tick(); }, options);
  model.portrait.addEventListener("load", tick, options);
  canvas.addEventListener("weatherchange", tick, options);
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }, options);
  canvas.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    look((event.clientX - drag.x) * .004, (event.clientY - drag.y) * .004);
    tick();
    drag.x = event.clientX;
    drag.y = event.clientY;
  }, options);
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; }, options);
  root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(button => {
    const key = button.dataset.step!;
    button.addEventListener("pointerdown", event => {
      button.setPointerCapture(event.pointerId);
      keys.add(key);
      tick();
    }, options);
    button.addEventListener("lostpointercapture", () => keys.delete(key), options);
    button.addEventListener("click", event => {
      if (event.detail) return;
      keys.add(key);
      tick();
      window.setTimeout(() => keys.delete(key), 120);
    }, options);
  });
  const clock = reduced ? window.setInterval(tick, 60000) : 0;
  return () => {
    clearInterval(clock);
    events.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    nearest?.removeAttribute("data-nearest");
  };
}
