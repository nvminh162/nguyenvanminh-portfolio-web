# Portfolio themes

The [portfolio](https://nvminh162.id.vn/) supports light and dark mode. The header toggle changes the colour scheme. The [seasonal calendar](seasonal-themes.md) includes the following events in both modes.

- [New Year](https://nvminh162.id.vn/?season=new-year) runs from 29 December through 3 January in Vietnam. The badge below the portrait shows the current year, counts down to the next year on 31 December and welcomes it at midnight.
- [Birthday](https://nvminh162.id.vn/?season=birthday) celebrates Minh’s birthday every 16 February, even during Tết. Minh wears a navy blazer and party hat. Select the cake beside the portrait to blow out the candles and reveal a message. Select it again to relight them.
- [Lunar New Year](https://nvminh162.id.vn/?season=lunar-new-year) runs from the 23rd day of the last Vietnamese lunar month through the tenth day of the first month. The badge names the incoming zodiac animal. Fireworks and a special greeting mark the first day of Tết.
- [Valentine’s Day](https://nvminh162.id.vn/?season=valentine) runs from 12 through 14 February. Tết takes priority in Auto when the dates overlap. Visitors can still select Valentine’s Day manually.
- [Women’s Day](https://nvminh162.id.vn/?season=womens-day) runs on 7 and 8 March. Click or tap an open area of the page to make a rose bloom.
- [April Fools’ Day](https://nvminh162.id.vn/?season=april-fools) runs on 1 April. Select the little fish beside the portrait for another joke.
- [Hung Kings Festival](https://nvminh162.id.vn/?season=hung-kings) falls on the tenth day of the third Vietnamese lunar month. A bronze-edged badge sits below the festival portrait. The theme keeps the head uncovered and preserves the default reactions.
- [Vietnam](https://nvminh162.id.vn/?season=vietnam) runs from 29 April through 1 May and from 1 through 3 September. The same theme celebrates both national holiday windows.
- [Mid-Autumn Festival](https://nvminh162.id.vn/?season=mid-autumn) runs from the 12th through the 16th day of the eighth lunar month. Look for a jade rabbit, a full moon and a star lantern.
- [Halloween](https://nvminh162.id.vn/?season=halloween) runs from 25 through 31 October. Bats fly past cobwebs and pumpkins, and a soft glow follows the mouse.
- [Christmas](https://nvminh162.id.vn/?season=christmas) runs from 10 through 28 December. Falling snow, gifts and header lights accompany the Santa hat.

## Choosing a season

Use the [shared controls](../workspace/README.md#shared-controls) in MinhOS Settings, iPhone Settings or MacBook Control Center to change colour mode, season and wallpaper. The three simulated devices share one wallpaper until the page reloads. Wave is the default. Dusk, Ocean, Forest and Bay leave the rest of the page unchanged. The MacBook editor stays dark in both colour modes.

The [iPhone](../workspace/README.md#phone) uses the active portrait on its home screen, in Contacts and in Social. Photos starts with the same portrait and browsing the album leaves the site selection unchanged. Use Settings to change the site colour mode and season. Control Center also switches the site between light and dark mode.

The framed photograph between the NVM logo and the calendar in [My Workspace](../workspace/README.md) matches the hero portrait in both colour modes. It follows the active season in the desk view and in Walk.

The wall calendar and **Season** button in [My Workspace](../workspace/README.md) open the same selector as the header. The lamp switches between daylight and a neon-lit city night. The window reflects [Ho Chi Minh City weather](../workspace/README.md#weather) in either colour mode. Both modes support [seasonal decorations](seasonal-themes.md#workspace-decorations). The elastic cursor ring disappears over the scene. Interactive objects glow and reveal a label on hover or keyboard focus. Reduced motion disables automatic camera movement and ambient animation, including the transitions in the [room tour](../workspace/README.md#room-tour). Petting the workspace kitten still shows a heart and a text reply in both colour modes. With reduced motion, the kitten and tour shortcuts bring the scene back into view without smooth scrolling.

The [Focus timer](../workspace/README.md#focus) follows the site colour mode. Its dial is blue during focus and teal during breaks. [Workspace badges](../workspace/README.md#badges) show a check mark for each earned badge in either mode. Reduced motion skips the counter animation.

Open the calendar between the speaker and the light/dark button in the header. All three controls have equal touch targets. Choose **Default** to turn off seasonal effects from any section. **Auto** follows the date in Vietnam. Choose an event by name to preview it. The [selector](../../src/components/seasonal/seasonal-selector.tsx) lists each event enabled in the [catalogue](../../src/components/seasonal/config.ts).

[Default](https://nvminh162.id.vn/?season=default) shows a `#OpenToWork` speech bubble with a small green dot beside the portrait. Auto shows the same bubble outside event dates. Selecting an event hides the availability message.

The choice lasts while you navigate between sections. Refreshing the page restores **Auto** and keeps your colour preference. A [direct preview link](seasonal-themes.md#preview-urls) applies once and removes its `season` parameter, so refreshing it also restores **Auto**.

## What visitors can use

| Feature | Behaviour | Source |
| --- | --- | --- |
| Colour scheme | Dark is the initial setting. The header button switches between light and dark. | [Provider](../../src/components/providers.tsx) · [Toggle](../../src/components/theme/funny-theme-toggle.tsx) · [Colours](../../src/app/globals.css) |
| Interactive Earth | Light mode illuminates more of the globe. Dark mode reveals more city lights. Both modes show Vietnam time. Reduced motion keeps the globe still until you move it and skips the paper plane. | [Earth guide](../earth/README.md) · [Renderer](../../src/components/sections/earth/globe.ts) |
| Header logo | The [interactive NVM logo](#interactive-nvm-logo) adapts to the colour mode and event. On narrow phones the home link keeps a 44 px touch target beside the [music controls](../music/README.md). | [Home logo](../../src/components/header/home-logo.tsx) · [Styles](../../src/components/header/home-logo.module.css) · [Outline](../../src/data/assets.ts) |
| Portrait | Each event has its own [local portrait](../../public/assets/avatars/). Clothing and hats are part of the photo. If an event image fails, the original black polo portrait appears. Most events add a frame, a badge and a speech bubble. The bubble sits above the portrait on mobile and towards the upper right on wide screens. | [Hero](../../src/components/sections/hero.tsx) · [Shared decorations](../../src/components/seasonal/celebration.tsx) |
| Background | Seasonal artwork stays behind the content as visitors scroll. The independent particle canvas uses half the particle count on narrow screens, pauses in hidden tabs and renders a static frame with reduced motion. Reduced motion keeps the scene static and disables falling decorations and interactive blooms. | [Event designs](seasonal-themes.md#event-designs) · [Particles](../../src/components/effects/particles.tsx) |
| Pointer | The elastic cursor follows a fine pointer above 768 px when motion is enabled. Valentine’s Day adds a trail of hearts and Halloween adds a warm glow. Both effects skip touch input and reduced motion. | [Cursor](../../src/components/effects/elastic-cursor.tsx) · [Heart trail](../../src/components/seasonal/valentine.tsx) · [Halloween](../../src/components/seasonal/halloween.tsx) |
| Reactions | Hold the right mouse button over an empty homepage area, drag towards an emoji and release for confetti and a shockwave. The gesture selects the nearest emoji direction. With reduced motion the page does not shake. The six [reaction choices](seasonal-themes.md#event-designs) follow the active event. | [Radial menu](../../src/components/radial-menu/index.tsx) · [Gesture hint](../../src/components/radial-menu/right-click-hint.tsx) |
| Virtual pet | The [ginger cat](../virtual-pet/README.md) wears a different [ear charm](seasonal-themes.md#cat-charms) for each event in both colour modes. Default removes the charm. | [Cat](../../src/components/effects/virtual-pet.tsx) · [Styles](../../src/components/effects/virtual-pet.module.css) |

[Minh’s Island](../developer-mode/README.md) opens after five quick logo taps or the keyboard sequence `minh`. The guide uses the active seasonal portrait. The island has its own twilight lighting and leaves the site colour mode unchanged.

## Interactive NVM logo

Select the NVM mark to return to the hero section. Its metallic finish is darker on light backgrounds and brighter on dark backgrounds. The [seasonal palette](seasonal-themes.md#logo-finishes) tints the same SVG outline in both modes.

Move the pointer across the link to tilt the mark and shift its reflection. A highlight follows the outline once on hover or keyboard focus. The link stays in place, and the elastic cursor ring disappears over the mark. Touch input keeps the logo level. Reduced motion keeps the finish static.

[Skill Universe](../skills/README.md) reuses the NVM outline in the centre of its orbits. The planets appear directly over the page background. Orbit lines, labels and project details follow the active colour mode.

On narrow screens the orbits use 80% of the available width to keep the ten technology labels apart. The backend ring includes Spring Boot in green, FastAPI in teal and NestJS in red.

## Warp Speed Scroll

The experimental [star field](../../src/components/effects/particles.tsx) drifts gently at rest. Faster scrolling stretches the stars into blue and violet trails. Light mode uses deeper colours and wider strokes for contrast against the pale background. Dark mode uses cyan and lavender with bright tips. Scroll up or use **Scroll to top** to reverse direction. Choose **Default** in the calendar to see the stars without event artwork.

The canvas projects stars at different depths in both colour modes. It samples page movement without intercepting wheel, touch or keyboard input. Reduced motion keeps the stars still and disables trails.

## How the pieces fit together

The [root layout](../../src/app/layout.tsx) wraps the page and overlays in the same colour provider. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) use the [seasonal hook](../../src/components/seasonal/use-seasonal-theme.ts) to combine the in-memory choice and the [calendar](../../src/components/seasonal/calendar.ts). The effect registry is checked against the catalogue IDs at compile time. It supplies optional reactions and loads only the active event’s decorations. See [Feature boundaries and removal](seasonal-themes.md#feature-boundaries-and-removal) for integration details.

For local installation and build commands, see [Getting started](../../README.md#getting-started).
