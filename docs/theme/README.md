# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. The background particles, portrait, cursor and reactions work independently of the date.

The [seasonal calendar](seasonal-themes.md) defines 10 holiday themes. All events are disabled, so visitors see the original portfolio year-round. The development build includes a calendar button for previewing enabled themes.

See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for the development-only selector, component reuse rules and how to remove seasonal effects independently of light and dark mode.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Header logo | The logo changes with the resolved light or dark mode. | [Header](../../src/components/header/header.tsx) · [Assets](../../src/data/assets.ts) |
| Portrait | The hero displays the GitHub avatar inside a responsive circular frame. | [Hero](../../src/components/sections/hero.tsx) |
| Background and pointer | A fixed 2D canvas draws particles. A separate component renders the elastic cursor. | [Overlays](../../src/components/app-overlays.tsx) · [Particles](../../src/components/Particles.tsx) · [Cursor](../../src/components/ui/ElasticCursor.tsx) |
| Reactions | On the homepage, hold the right mouse button over an empty area, drag towards an emoji and release. The selection triggers confetti and a shockwave. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same theme provider. The colour scheme controls readability and logo contrast. A seasonal theme is an optional decoration layer. For example, Christmas should work in either light or dark mode without changing the visitor’s preference.

## Previewing a season in development

Run `npm run dev` and open the calendar button immediately left of the light/dark toggle. **Auto** follows the calendar and **Default** sets `?season=default` to suppress seasonal decorations. These currently look identical. Each event appears in the menu once enabled in the [catalogue](../../src/components/seasonal/config.ts). The selection lives in the URL and leaves the colour preference unchanged.

The [selector](../../src/components/seasonal/seasonal-selector.tsx) reads the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts), which combines URL selection and the [calendar](../../src/components/seasonal/calendar.ts). The [scroll handler](../../src/components/animated-background.tsx), [header navigation](../../src/components/header/nav/body/body.tsx) and hero links preserve the query string when moving between sections. Production has no selector or seasonal artwork.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
