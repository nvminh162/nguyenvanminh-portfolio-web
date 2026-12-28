# Interactive Earth

The globe in [Contact](https://nvminh162.id.vn/#contact) opens over Vietnam. The red star marker indicates the country. The clock below shows the current local time in `Asia/Ho_Chi_Minh` (UTC+7). The illuminated routes are illustrative. They use no visitor location or contact details.

Drag horizontally on touchscreens, drag in any direction with a mouse or focus the globe and use the arrow keys. Vertical swipes and the mouse wheel scroll the page. Use the magnifying glasses to zoom. Select **Return to Vietnam** or press Home on the globe to restore the initial view and slow rotation.

A successful [contact form](../contact/README.md) submission signals the globe to fly a paper plane towards Vietnam when the globe comes into view. The [form](../../src/components/sections/collaborate/contact-form.tsx) sends only the event `portfolio:contact-sent` to the globe. Delivery and confirmation work independently of the animation.

## Display and imagery

The [component](../../src/components/sections/earth/index.tsx) loads the [Three.js renderer](../../src/components/sections/earth/globe.ts) near Contact and stops rendering offscreen or in a hidden tab. Reduced motion disables automatic rotation, drifting clouds, moving lights and the plane. A static globe replaces the WebGL view when unavailable. The clock and contact links remain usable.

The sun angle follows the [colour mode](../theme/README.md). Light mode favours the sunlit surface and dark mode highlights the night lights. Lighting and cloud movement are artistic interpretations. The [local WebP textures](../../public/assets/earth/) use these NASA composites.

- Surface and clouds from [The Blue Marble (2002)](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), NASA Goddard Space Flight Center, Reto Stöckli and Robert Simmon.
- Night lights from [Black Marble (2016)](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/), NASA Earth Observatory, Joshua Stevens, using Suomi NPP VIIRS data from Miguel Román, NASA GSFC.

With the [local server running](../../README.md#checks-and-production-preview), run `node --test tests/browser/earth.test.mjs` for the [browser checks](../../tests/browser/earth.test.mjs). Contact requests in these checks are intercepted locally.
