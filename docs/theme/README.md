# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. The [seasonal calendar](seasonal-themes.md) defines 10 holiday themes. **New Year** is the only enabled event.

From 29 December through 3 January in Vietnam, a speech bubble beside the portrait shows a randomly chosen English wish. A separate badge below the portrait shows the current year, counts down to the next year on 31 December and welcomes it at midnight. [Preview New Year](https://nvminh162.id.vn/?season=new-year) at any time. Use the **×** on the badge to turn off seasonal effects until the next reload.

## Choosing a season

Open the calendar icon immediately left of the light/dark button on the homepage. **Auto** follows the date in Vietnam, **Default** turns off decorations and **New Year** previews the event. The [selector](../../src/components/seasonal/seasonal-selector.tsx) lists each event enabled in the [catalogue](../../src/components/seasonal/config.ts).

The choice lasts while you navigate between sections. Refreshing the page restores **Auto** and keeps your colour preference. A [direct preview link](seasonal-themes.md#preview-urls) applies once and removes its `season` parameter, so refreshing it also restores **Auto**.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Header logo | The logo changes with the resolved light or dark mode. | [Header](../../src/components/header/header.tsx) · [Assets](../../src/data/assets.ts) |
| Portrait | A gold frame leaves the face unobstructed. The speech bubble sits above the portrait on mobile and towards the upper right on wider screens. Reloading or reactivating New Year draws a wish from the same set. | [Hero](../../src/components/sections/hero.tsx) · [New Year](../../src/components/seasonal/new-year.tsx) |
| Background and pointer | New Year adds gold confetti and fireworks in the hero. The existing particle background, elastic cursor and mode-specific logo stay unchanged. Reduced motion keeps the frame, bubble and fireworks static and stops the seasonal confetti. | [Overlays](../../src/components/app-overlays.tsx) · [Particles](../../src/components/Particles.tsx) · [Cursor](../../src/components/ui/ElasticCursor.tsx) |
| Reactions | Hold the right mouse button over an empty homepage area, drag towards an emoji and release for confetti and a shockwave. New Year replaces the six choices with 🎆 🎇 🎉 🥂 🍾 ✨. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same colour provider. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) use the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts) to combine the in-memory choice and the [calendar](../../src/components/seasonal/calendar.ts). They pass optional reactions to the menu and load the New Year decorations only when active. See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for integration details.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
