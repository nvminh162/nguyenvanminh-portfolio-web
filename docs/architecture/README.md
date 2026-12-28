# Application structure

The [root layout](../../src/app/layout.tsx) shares fonts, icons, providers, navigation, footer and global overlays between routes. The [homepage](../../src/app/page.tsx) is a Server Component. It owns the profile metadata, structured data and section order. Content lives in [src/data](../../src/data/).

## Navigation

The [header links](../../src/components/header/config.ts) follow the order of the eight homepage sections. Hero maps to the root URL. [My Workspace](../workspace/README.md) comes last, after Contact. [SectionHashSync](../../src/components/section-hash-sync.tsx) measures section starts when the layout changes. It keeps the requested anchor in view while the Projects pin changes the page height. Once visitors scroll away, it updates the active hash without adding a history entry or dropping other query parameters.

If a resize and scroll arrive together, the hash handler checks whether the visitor has already scrolled past the requested section before realigning it. This preserves the new scroll position when the browser delivers the resize first.

The [project track](../../src/components/sections/projects/index.tsx) uses a single GSAP pin. Its horizontal distance depends on the track and viewport widths. Keep the pin inside the Projects section so a layout change is observable. [SectionHeader](../../src/components/sections/section-header.tsx) clips following content while the heading is sticky. Put the heading first and the cards or viewer alongside it.

## Component boundaries

- [Summary](../../src/components/sections/summary.tsx) and [Skills](../../src/components/sections/skills.tsx) provide different content to [SectionCard](../../src/components/sections/section-card.tsx). The shared shell owns the title, tag and entrance animation. [Skill Universe](../skills/README.md) sits above the two skills cards and reads technology IDs from the project catalogue.
- [Resume](../../src/components/sections/resume/index.tsx) owns the scale, page count and error display. The [viewer](../../src/components/sections/resume/resume-pdf-viewer.tsx) measures its container and loads the local PDF worker. The [CV path](../../src/data/assets.ts) goes through a [rewrite](../../next.config.ts). Update both the filename and the upstream path when the PDF location changes.
- The [contact form](../contact/README.md) sends a request to the App Router. Email configuration and templates stay on the server.
- [Seasonal overlays](../theme/seasonal-themes.md) attach to the main element and the portrait by ID. Keep those elements stable when moving sections.
- The [performance guide](../performance/README.md) covers the browser checks for these boundaries.
