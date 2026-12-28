# My Workspace

Open [Workspace](http://127.0.0.1:3000/#workspace) from the menu or scroll past Contact to the last section. Hover over an object to reveal its action or use the labelled shortcuts beside the room. Each shortcut and its object share one focus target. Tab through the shortcuts and press Enter to activate one.

## Camera

Drag to turn the room or focus the canvas and use the arrow keys. Use the magnifiers to zoom. **Explore** brings the desk closer and enables wheel zoom over the scene. Vertical swipes normally scroll the page. In Explore, dragging vertically changes the viewing angle. Use **Done**, **Reset view**, Escape or a double-click on the background to restore the starting view and normal scrolling.

The camera follows the mouse slightly. Hover near the chair to turn it. The screens type, keyboard colours cycle, steam rises from the coffee, plants sway and the PC fans spin. The wall clock shows Vietnam time. Clouds move across the window, with stars and rain in dark mode. Reduced motion keeps manual controls available and stops ambient animation and camera easing.

## Shortcuts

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

The [workspace component](../../src/components/sections/workspace/index.tsx) loads the [Three.js room](../../src/components/sections/workspace/room.ts) within 300 px of the section. The [camera controller](../../src/components/sections/workspace/orbit-view.ts) projects the eight targets onto the scene as the camera moves. The [artwork](../../src/components/sections/workspace/art.ts) uses canvas textures for screens, wood grain, the calendar, skyline and wall art. The renderer groups solid parts by assembly and reuses the shadow map. It stops animation when the section or tab is hidden.

Without WebGL 2 the room uses the [static menu preview](../../public/assets/nav-link-previews/workspace.webp) and the labelled shortcuts remain usable. Without JavaScript the four navigation links remain available.
