import { MathUtils, OrthographicCamera, Vector3, type Scene, type WebGLRenderer } from "three";

export type Model = {
  scene: Scene;
  portrait: HTMLImageElement;
  targets: Map<string, { center: [number, number, number]; width: number; height: number }>;
  animate: (time: number, chair: number, key?: string) => boolean;
};

const devices = {
  monitor: { yaw: .02, pitch: .14, zoom: 3.35, x: .06, y: 3.25, z: -1.9 },
  laptop: { yaw: .02, pitch: .21, zoom: 5.5, x: -2.12, y: 2.48, z: -1.55 },
  phone: { yaw: .08, pitch: .29, zoom: 5, x: 3.32, y: 2.52, z: -.63 },
};
export type Device = keyof typeof devices;

// Frame the window, the main display and the Mac Studio without crossing the device clipping plane.
const shots = [
  { yaw: .81, pitch: .33, zoom: 1.65, x: -1.38, y: 2.85, z: .05 },
  { yaw: .1, pitch: .25, zoom: 1.78, x: .25, y: 3.2, z: -1.65 },
  { yaw: .35, pitch: .58, zoom: 1.7, x: 1.55, y: 2.9, z: .1 },
];

export function orbitView(canvas: HTMLCanvasElement) {
  const height = 9.96,
    width = height * 1.26;
  const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 80);
  const home = { yaw: 0.51, pitch: 0.46, zoom: 1, x: 0, y: 2.6, z: 0 };
  const goal = { ...home },
    pose = { ...home };
  const route = [goal, ...shots, goal];
  const shot = { ...home };
  let tour: { seconds: number; onEnd: () => void } | undefined;
  let tick = () => {};
  let tilt = 0,
    lift = 0,
    chair = 0,
    swivel = 0;
  function startTour(onEnd: () => void) {
    if (tour) return;
    tilt = lift = swivel = 0;
    tour = { seconds: 0, onEnd };
    tick();
  }
  function stopTour() {
    if (!tour) return;
    const { onEnd } = tour;
    tour = undefined;
    onEnd();
    tick();
  }
  function target(dt: number, reduced: boolean) {
    if (!tour) return goal;
    if (reduced) return shots[1];
    tour.seconds += dt;
    const progress = tour.seconds / 4.5;
    const index = Math.floor(progress);
    if (index >= route.length - 1) {
      stopTour();
      return goal;
    }
    const amount = MathUtils.smoothstep(progress - index, 0, 1);
    for (const prop of ["yaw", "pitch", "zoom", "x", "y", "z"] as const) {
      shot[prop] = MathUtils.lerp(route[index][prop], route[index + 1][prop], amount);
    }
    return shot;
  }
  function reset() {
    stopTour();
    Object.assign(goal, home);
    tilt = lift = swivel = 0;
    tick();
  }
  function zoom(step: number) {
    stopTour();
    goal.zoom = MathUtils.clamp(goal.zoom + step, 0.84, 1.55);
    tick();
  }
  function approachDevice(device: Device) {
    stopTour();
    tilt = lift = 0;
    Object.assign(goal, devices[device]);
    tick();
  }
  function rotate(horizontal: number, vertical: number) {
    stopTour();
    goal.yaw = MathUtils.clamp(goal.yaw + horizontal, 0.08, 0.82);
    goal.pitch = MathUtils.clamp(goal.pitch + vertical, 0.24, 0.72);
    tick();
  }

  function start(root: HTMLElement, renderer: WebGLRenderer, model: Model, reduced: boolean) {
    const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-object]"), (el) => ({
      el,
      target: model.targets.get(el.dataset.object!)!,
    }));
    const point = new Vector3();
    let w = 0,
      h = 0,
      left = 0,
      top = 0;
    function project() {
      const distance = 18 * Math.cos(pose.pitch);
      camera.position.set(pose.x + distance * Math.sin(pose.yaw), pose.y + 18 * Math.sin(pose.pitch), pose.z + distance * Math.cos(pose.yaw));
      camera.lookAt(pose.x, pose.y, pose.z);
      // Clip the chair when moving through it towards the display.
      camera.near = pose.zoom > 2 ? 15 : .1;
      camera.zoom = pose.zoom;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      for (const { el, target } of buttons) {
        point.set(...target.center).project(camera);
        const hitWidth = Math.max(24, (target.width / width) * w * pose.zoom);
        // Off-screen targets must not widen the mobile viewport during a close-up.
        if (pose.zoom > 2 || Math.abs(point.x) + hitWidth / w > 1 || Math.abs(point.y) > 1) {
          el.style.display = "none";
          continue;
        }
        el.style.display = "";
        el.style.left = left + ((point.x + 1) * w) / 2 + "px";
        el.style.top = top + ((1 - point.y) * h) / 2 + "px";
        el.style.width = hitWidth + "px";
        el.style.height = Math.max(24, (target.height / height) * h * pose.zoom) + "px";
      }
    }

    let frame = 0,
      last = 0,
      time = 0,
      dirty = true;
    function render(now: number) {
      frame = 0;
      if (document.hidden || !w) return;
      const elapsed = now - last;
      if (!dirty && elapsed < (w < 540 ? 48 : 32)) {
        tick();
        return;
      }
      const dt = Math.min(80, elapsed) / 1000;
      last = now;
      const destination = target(dt, reduced);
      const ease = reduced ? 1 : 1 - Math.exp(-dt * (destination.zoom > 2 ? 5 : 12));
      const approach = (a: number, b: number) => (Math.abs(a - b) < 0.0005 ? b : a + (b - a) * ease);
      const yaw = approach(pose.yaw, destination.yaw + tilt),
        pitch = approach(pose.pitch, destination.pitch + lift);
      const scale = approach(pose.zoom, destination.zoom);
      if (!reduced) time += dt;
      chair = approach(chair, swivel);
      const catMoved = model.animate(time, chair);
      if (dirty || catMoved || yaw !== pose.yaw || pitch !== pose.pitch || scale !== pose.zoom ||
          pose.x !== destination.x || pose.y !== destination.y || pose.z !== destination.z) {
        pose.x = approach(pose.x, destination.x);
        pose.y = approach(pose.y, destination.y);
        pose.z = approach(pose.z, destination.z);
        pose.yaw = yaw;
        pose.pitch = pitch;
        pose.zoom = scale;
        project();
        root.dataset.ready = "true";
        dirty = false;
      }
      renderer.render(model.scene, camera);
      if (!reduced) tick();
    }
    tick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const resize = new ResizeObserver(() => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      left = canvas.offsetLeft;
      top = canvas.offsetTop;
      const ratio = Math.min(devicePixelRatio, w < 540 ? 2 : 1.5);
      renderer.setSize(w * ratio, h * ratio, false);
      dirty = true;
      tick();
    });
    resize.observe(root);
    resize.observe(canvas);
    let drag: { id: number; x: number; y: number; active: boolean } | undefined;
    const onDesk = (e: Event) =>
      e.target === canvas || (e.target instanceof HTMLElement && e.target.hasAttribute("data-object"));
    const explore = () => root.dataset.explore === "true";
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || !onDesk(e)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
    }
    function move(e: PointerEvent) {
      if (!e.isPrimary) return;
      if (drag && drag.id === e.pointerId && e.buttons) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!drag.active && Math.hypot(dx, dy) < 6) return;
        if (!drag.active) {
          canvas.setPointerCapture(e.pointerId);
          root.dataset.dragging = "true";
          drag.active = true;
          tilt = lift = swivel = 0;
        }
        drag.x = e.clientX;
        drag.y = e.clientY;
        rotate((-dx / w) * 1.9, (dy / h) * 0.94);
      } else if (!tour && !reduced && e.pointerType === "mouse") {
        if (!onDesk(e)) {
          leave();
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / w - 0.5,
          y = (e.clientY - rect.top) / h - 0.5;
        tilt = x * 0.14;
        lift = -y * 0.08;
        swivel = Math.abs(x) < 0.14 && y > 0.04 && y < 0.34 ? -0.32 : 0;
      }
    }
    function leave() {
      tilt = lift = swivel = 0;
    }
    function up() {
      drag = undefined;
      delete root.dataset.dragging;
    }
    function wheel(e: WheelEvent) {
      if (!explore() || !onDesk(e) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      zoom(-MathUtils.clamp(e.deltaY * (e.deltaMode ? 16 : 1) * 0.0015, -0.16, 0.16));
    }
    const events = new AbortController();
    const options = { signal: events.signal };
    root.addEventListener(
      "dragstart",
      (event) => {
        if (drag) event.preventDefault();
      },
      options,
    );
    root.addEventListener("pointerdown", down, options);
    root.addEventListener("pointermove", move, options);
    root.addEventListener("pointerleave", leave, options);
    root.addEventListener("pointerup", up, options);
    root.addEventListener("pointercancel", up, options);
    root.addEventListener("wheel", wheel, { ...options, passive: false });
    document.addEventListener("visibilitychange", tick, options);
    model.portrait.addEventListener("load", tick, options);
    canvas.addEventListener("weatherchange", tick, options);
    let clock: number;
    function nextMinute() {
      clock = window.setTimeout(
        () => {
          tick();
          nextMinute();
        },
        60000 - (Date.now() % 60000),
      );
    }
    if (reduced) nextMinute();
    return () => {
      events.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(clock);
      tick = () => {};
      stopTour();
      up();
      leave();
    };
  }
  return { controls: { zoom, rotate, reset, approachDevice, startTour, stopTour }, start };
}
