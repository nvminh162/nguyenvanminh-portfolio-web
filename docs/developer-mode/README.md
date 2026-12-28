# Minh’s Island

On the homepage, type `minh` outside form fields or tap the NVM logo five times. Keep the gap between presses under one second. This hidden shortcut opens a small portfolio map and grants no extra permissions.

Move the robot with WASD or the arrow keys, tap the ground, or choose a named location. The central path connects the four destinations. Select Minh to meet the guide in the [current seasonal outfit](../theme/seasonal-themes.md#island-guide).

| Location | Destination |
| --- | --- |
| Projects studio | `#projects` |
| Skills library | `#skills` |
| Experience office | `#resume` |
| Contact mailbox | `#contact` |

Follow the link below the map to leave for that section. Press Escape or use Close to return without navigating. Keyboard users can also tab through the locations and activate them with Enter or Space.

[EasterEggs](../../src/components/effects/easter-eggs.tsx) loads the [dialog](../../src/components/effects/developer-mode/index.tsx) on demand. The [controller](../../src/components/effects/developer-mode/world.ts) renders the [Three.js scenery](../../src/components/effects/developer-mode/island.ts) on resize and during movement. Reduced motion makes travel instant. Without WebGL 2 the same location buttons and links remain available.
