# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. The [seasonal calendar](seasonal-themes.md) defines 10 holiday themes. **New Year** is the only enabled event.

From 29 December through 3 January in Vietnam, the homepage displays gold confetti, fireworks and glasses showing the incoming year. The portrait badge counts down on 31 December and shows a greeting from midnight. [Preview New Year](https://nvminh162.id.vn/?season=new-year) at any time. Use the **×** beside the greeting to [turn off seasonal effects](https://nvminh162.id.vn/?season=default) for this URL. Remove `season` to restore automatic selection.

See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for the development-only selector, component reuse rules and how to remove seasonal effects independently of light and dark mode.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Header logo | The logo changes with the resolved light or dark mode. | [Header](../../src/components/header/header.tsx) · [Assets](../../src/data/assets.ts) |
| Portrait | New Year layers glasses and a greeting over the original GitHub portrait. | [Hero](../../src/components/sections/hero.tsx) · [New Year](../../src/components/seasonal/new-year.tsx) |
| Background and pointer | New Year adds confetti and fireworks in the hero. The existing particle background, elastic cursor and mode-specific logo stay unchanged. Reduced motion keeps the fireworks static and stops the seasonal confetti. | [Overlays](../../src/components/app-overlays.tsx) · [Particles](../../src/components/Particles.tsx) · [Cursor](../../src/components/ui/ElasticCursor.tsx) |
| Reactions | Hold the right mouse button over an empty homepage area, drag towards an emoji and release for confetti and a shockwave. New Year replaces the six choices with 🎆 🎇 🎉 🥂 🍾 ✨. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same colour provider. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) use the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts) to combine URL selection and the [calendar](../../src/components/seasonal/calendar.ts). They pass optional reactions to the menu and load the New Year decorations only when active. Switching colour modes preserves the season.

## Previewing a season in development

Run `npm run dev` and open **Season** immediately left of the light/dark toggle. On mobile, look for the calendar icon. **Auto** follows the calendar, **Default** suppresses seasonal decorations and **New Year** previews the event. Each event appears once enabled in the [catalogue](../../src/components/seasonal/config.ts).

The [selector](../../src/components/seasonal/seasonal-selector.tsx) is development-only. Direct preview URLs also work in production. The [scroll handler](../../src/components/animated-background.tsx), [header navigation](../../src/components/header/nav/body/body.tsx) and hero links preserve the query string when moving between sections.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
