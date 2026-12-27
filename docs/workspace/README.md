# My Workspace

Open [Workspace](http://127.0.0.1:3000/#workspace) from the menu or scroll past Summary. Select a marked object in the room or use its labelled shortcut. Both share one focus target. Tab through the shortcuts and press Enter to activate one.

| Object | Action |
| --- | --- |
| Monitor | Go to Projects |
| Laptop | Open Minh’s GitHub profile in a new tab |
| Book | View the Resume section |
| Phone | Go to Contact |
| Speaker | Play or pause the [header player](../music/README.md) |
| Lamp | Switch between day and night across the site |
| Calendar | Choose a [season](../theme/seasonal-themes.md#workspace-decorations) |
| Cup | Reveal a coffee break message |

## Rendering

The [workspace component](../../src/components/sections/workspace/index.tsx) loads the [Three.js room](../../src/components/sections/workspace/room.ts) within 300 px of the section. The camera projects the eight targets onto the same canvas coordinates as the model. The renderer draws on demand while the section is visible, with a pixel ratio capped at two. The [artwork](../../src/components/sections/workspace/art.ts) uses canvas textures for the screens, calendar, city skyline and wall art.

Without WebGL 2 the room uses the [static menu preview](../../public/assets/nav-link-previews/workspace.webp) and the labelled shortcuts remain usable. Without JavaScript the four navigation links remain available.
