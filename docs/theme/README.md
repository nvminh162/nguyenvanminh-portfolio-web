# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. Four of the ten themes in the [seasonal calendar](seasonal-themes.md) are available.

- [New Year](https://nvminh162.id.vn/?season=new-year) runs from 29 December through 3 January in Vietnam. The badge below the portrait shows the current year, counts down to the next year on 31 December and welcomes it at midnight.
- [Lunar New Year](https://nvminh162.id.vn/?season=lunar-new-year) runs from the 23rd day of the last Vietnamese lunar month through the tenth day of the first month. The badge names the incoming zodiac animal. Fireworks and a special greeting mark the first day of Tết.
- [Valentine’s Day](https://nvminh162.id.vn/?season=valentine) runs from 12 through 14 February. Tết takes priority in Auto when the dates overlap. Visitors can still select Valentine’s Day manually.
- [Women’s Day](https://nvminh162.id.vn/?season=womens-day) runs on 7 and 8 March. Click or tap an open area of the page to make a rose bloom.

## Choosing a season

Open the calendar icon immediately left of the light/dark button in the header. Choose **Default** to turn off seasonal effects from any section. **Auto** follows the date in Vietnam. Choose an event by name to preview it. The [selector](../../src/components/seasonal/seasonal-selector.tsx) lists each event enabled in the [catalogue](../../src/components/seasonal/config.ts).

The choice lasts while you navigate between sections. Refreshing the page restores **Auto** and keeps your colour preference. A [direct preview link](seasonal-themes.md#preview-urls) applies once and removes its `season` parameter, so refreshing it also restores **Auto**.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Header logo | The logo changes with the resolved light or dark mode. | [Header](../../src/components/header/header.tsx) · [Assets](../../src/data/assets.ts) |
| Portrait | Each theme frames the portrait and shows an English wish above it on mobile or towards the upper right on wide screens. Tết adds a red and gold khăn đóng, Valentine’s Day a rose frame and Women’s Day a flower crown above the forehead. Each leaves the face unobstructed. | [Hero](../../src/components/sections/hero.tsx) · [Shared decorations](../../src/components/seasonal/celebration.tsx) |
| Background | New Year adds gold ribbons, fireworks and confetti. Tết adds lanterns, flowering branches, drifting blossoms and lucky envelopes. Valentine’s Day adds a pink glow, heart-shaped ribbons and floating hearts. Women’s Day adds tulips in the lower corners and drifting petals. Reduced motion keeps the scene static and disables falling decorations and interactive blooms. | [New Year](../../src/components/seasonal/new-year.module.css) · [Tết](../../src/components/seasonal/lunar-new-year.module.css) · [Valentine’s Day](../../src/components/seasonal/valentine.module.css) · [Women’s Day](../../src/components/seasonal/womens-day.module.css) · [Particles](../../src/components/Particles.tsx) |
| Pointer | The elastic cursor stays in place. On Valentine’s Day a short trail of hearts follows the mouse. Touch input and reduced motion skip the trail. | [Cursor](../../src/components/ui/ElasticCursor.tsx) · [Heart trail](../../src/components/seasonal/valentine.tsx) |
| Reactions | Hold the right mouse button over an empty homepage area, drag towards an emoji and release for confetti and a shockwave. The six [reaction choices](seasonal-themes.md#event-designs) follow the active event. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same colour provider. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) use the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts) to combine the in-memory choice and the [calendar](../../src/components/seasonal/calendar.ts). They pass optional reactions to the menu and load only the active event's decorations. See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for integration details.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
