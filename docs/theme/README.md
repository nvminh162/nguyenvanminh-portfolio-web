# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. The background particles, portrait, cursor and reactions work independently of the date.

The [seasonal theme specification](seasonal-themes.md) defines 10 holiday themes and their calendar. The site does not currently select holidays, load seasonal artwork or interpret `?season=` URLs.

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

The [section scroll handler](../../src/components/animated-background.tsx) writes section hashes such as `#projects`. It currently replaces the URL without preserving query parameters. Seasonal previews must retain the selected season when the section changes.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
