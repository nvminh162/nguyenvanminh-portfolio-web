# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. Two of the ten events in the [seasonal calendar](seasonal-themes.md) are available.

- [New Year](https://nvminh162.id.vn/?season=new-year) runs from 29 December through 3 January in Vietnam. The badge below the portrait shows the current year, counts down to the next year on 31 December and welcomes it at midnight.
- [Lunar New Year](https://nvminh162.id.vn/?season=lunar-new-year) runs from the 23rd day of the last Vietnamese lunar month through the tenth day of the first month. The badge names the incoming zodiac animal. Fireworks and a special greeting mark the first day of Tết.

## Choosing a season

Open the calendar icon immediately left of the light/dark button in the header. Choose **Default** to turn off seasonal effects from any section. **Auto** follows the date in Vietnam. Choose **New Year** or **Lunar New Year** to preview that event. The [selector](../../src/components/seasonal/seasonal-selector.tsx) lists each event enabled in the [catalogue](../../src/components/seasonal/config.ts).

The choice lasts while you navigate between sections. Refreshing the page restores **Auto** and keeps your colour preference. A [direct preview link](seasonal-themes.md#preview-urls) applies once and removes its `season` parameter, so refreshing it also restores **Auto**.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Header logo | The logo changes with the resolved light or dark mode. | [Header](../../src/components/header/header.tsx) · [Assets](../../src/data/assets.ts) |
| Portrait | Both themes frame the portrait and show an English wish above it on mobile or towards the upper right on wide screens. Tết adds a red and gold khăn đóng. | [Hero](../../src/components/sections/hero.tsx) · [Shared decorations](../../src/components/seasonal/celebration.tsx) |
| Background and pointer | New Year adds gold ribbons, fireworks and confetti across the homepage. Tết adds swinging lanterns, flowering branches, drifting blossoms and lucky envelopes. Reduced motion keeps the scene static and hides falling decorations. The original particles and elastic cursor stay unchanged. | [New Year](../../src/components/seasonal/new-year.module.css) · [Tết](../../src/components/seasonal/lunar-new-year.module.css) · [Particles](../../src/components/Particles.tsx) · [Cursor](../../src/components/ui/ElasticCursor.tsx) |
| Reactions | Hold the right mouse button over an empty homepage area, drag towards an emoji and release for confetti and a shockwave. New Year offers 🎆 🎇 🎉 🥂 🍾 ✨ and Tết offers 🧧 🌸 🍊 🏮 💰 🐉. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same colour provider. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) use the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts) to combine the in-memory choice and the [calendar](../../src/components/seasonal/calendar.ts). They pass optional reactions to the menu and load only the active event's decorations. See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for integration details.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
