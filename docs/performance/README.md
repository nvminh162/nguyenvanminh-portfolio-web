# Loading and performance

The initial HTML includes the portfolio sections. The [entrance animation](../../src/components/preloader/style.module.scss) uses CSS, ignores pointer input and finishes without waiting for hydration. It is skipped when scripting is disabled or the visitor prefers reduced motion.

[My Workspace](../workspace/README.md) targets 30 frames per second, or 20 on canvases narrower than 540 px. Screen and window textures refresh at most eight times per second. The wall clock refreshes once per minute. Hidden scenes stop drawing. Reduced motion draws on demand for camera controls, clock, weather and layout changes. The room requests [weather](../workspace/README.md#weather) only while visible and reuses its existing window texture when conditions change. The heading reserves two lines so a delayed reading keeps the scene and its touch targets in place.

[Skill Universe](../skills/README.md) loads Three.js within 350 px of the map. It caps the canvas pixel ratio at 2 and updates automatic orbits at approximately 30 frames per second while visible. Hovering over, focusing or selecting a planet stops automatic rotation. The orbits also stop when the map leaves the viewport.

The [project track](../../src/components/sections/projects/index.tsx) measures its scroll distance at startup to keep anchor positions stable. It waits until the cards approach the viewport to load tilt effects for fine pointers with motion enabled.

The [Resume section](../../src/components/sections/resume/index.tsx) reserves the viewer height before loading. It requests the viewer near the viewport. A direct Resume link therefore loads it immediately, while a visitor staying at the top does not need the worker or PDF. The download link is independent of the viewer.

The [footer](../../src/components/footer/footer.tsx) loads the Blog animation on demand. The [particle canvas](../../src/components/effects/particles.tsx) cancels its frame when hidden, uses a static frame with reduced motion and caps its pixel ratio at 2. [Warp Speed Scroll](../theme/README.md#warp-speed-scroll) targets 30 frames per second at rest and 60 during fast scrolling. It projects 90 stars below 768 px and 180 on wider screens, skipping trails outside the viewport.

## Reproducing the checks

1. Install dependencies with `npm ci`. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
2. Start the production build with `npm start`. In another terminal with Chrome installed, run `npm run test:browser`. Use the same `PORT` in both terminals if changing the default 3000. The [browser tests](../../tests/browser/portfolio.test.mjs) target loopback only.
3. Inspect direct links to Resume, Collaborate and Contact. Check menu focus, horizontal project scrolling, zoom at 200%, both colour modes, reduced motion and the seasonal selector on desktop and mobile.
4. For Lighthouse comparisons, use the same URL, seasonal setting, browser version and throttling preset. Take the median of at least three cold runs per device profile. Measure again on the public deployment because local network timings differ.
5. Inspect script transfer, long tasks and the portrait request. Distinguish lab [blocking time](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time) from real visitor [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).
