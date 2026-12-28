# Seasonal themes

All eleven themes are available in both colour modes. The [theme guide](README.md) explains how to preview or dismiss the active event.

## Feature boundaries and removal

Seasonal behaviour lives in [src/components/seasonal/](../../src/components/seasonal/). The [homepage overlays](../../src/components/seasonal/seasonal-overlays.tsx) resolve the active season independently of the header selector.

| Responsibility | Integration rule |
| --- | --- |
| Calendar and preview | The [catalogue](../../src/components/seasonal/config.ts) defines IDs, names, dates and priority in array order. Set an event's `enabled` flag to `true` with its implementation. The [hook](../../src/components/seasonal/use-seasonal-theme.ts), menu and URL validation use the same filtered list. |
| Seasonal selector | The homepage [header](../../src/components/header/header.tsx) places the [selector](../../src/components/seasonal/seasonal-selector.tsx) between the speaker and colour toggle in production and development. The header controls spacing for all three icons. The selector uses [Button](../../src/components/ui/button.tsx) and [DropdownMenu](../../src/components/ui/dropdown-menu.tsx) with radio items. |
| Colour mode | Leave the [light/dark toggle](../../src/components/theme/funny-theme-toggle.tsx), its preference and `next-themes` independent. Switching seasons must preserve the selected colour mode, and vice versa. |
| Portrait | The [hero](../../src/components/sections/hero.tsx) reserves a circular crop inside `#portrait-frame`. Once the calendar or preview resolves, the overlays mount the active image in `#portrait-image`. Without JavaScript, the hero displays the default image. |
| Visual effects | [AppOverlays](../../src/components/app-overlays.tsx) mounts the [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) on the homepage. Every catalogue ID maps to its reactions and a dynamically loaded component. The [shared celebration component](../../src/components/seasonal/celebration.tsx) uses React portals to attach the fixed background to the main element and decorations to the portrait frame. The original particle canvas and cursor remain independent. The canvas pauses while hidden, and the elastic cursor is disabled for touch-only input or reduced motion. |

### Selector behaviour

- The calendar icon opens a menu with **Auto**, **Default** and one entry per enabled theme. Both national holidays share one Vietnam entry. A radio indicator marks the selection. Use the arrow keys and Enter to select or Escape to close.
- **Auto** follows the calendar. **Default** suppresses seasonal decorations even during an event. The [seasonal overlays](../../src/components/seasonal/seasonal-overlays.tsx) show the `#OpenToWork` bubble only when the resolved theme is `default`. Selecting an event hides it while keeping the actual date in Vietnam.
- The choice lives only in page memory. The menu leaves the URL and browser storage untouched. A reload returns to **Auto**. The [section scroll handler](../../src/components/section-hash-sync.tsx) preserves unrelated query parameters.

### Removing the feature

**Remove only the selector.** Remove its import and render site from the header and the calendar action in [My Workspace](../workspace/README.md). The hook and calendar have no dependency on the selector.

**Remove all seasonal behaviour.** Disconnect the selector and replace the seasonal boundary in `AppOverlays` with the original homepage `<RadialMenu />`. Use the default room artwork and a local date in the workspace, removing its seasonal hook and type import. Render the default image directly in the hero by removing its `noscript` wrapper. Keep the default path in [assets](../../src/data/assets.ts) and remove the seasonal type import, portrait IDs, event images, seasonal module and seasonal tests. The original portrait, particle background, cursor, six reactions and colour toggle work without seasonal settings or a seasonal provider.

Keep this specification and the [theme guide](README.md) in sync with any change to these boundaries. Document the actual integration points when they exist.

## Calendar

The design covers **12 event windows, 11 seasonal themes and one default appearance**. Both Vietnamese national celebrations share `vietnam`. Each window specifies when the website shows decorations.

The table uses **day/month** and Vietnam time (`Asia/Ho_Chi_Minh`, UTC+7). The catalogue stores zero-padded `MM-DD` pairs for comparison. Both endpoints are inclusive. A range such as 29/12–03/01 crosses the year boundary in its own calendar.

| Occasion | Theme ID | Calendar | Active dates |
| --- | --- | --- | --- |
| New Year | `new-year` | Gregorian | 29/12–03/01 |
| Minh’s birthday | `birthday` | Gregorian | 16/02 |
| Tết Nguyên Đán | `lunar-new-year` | Vietnamese lunar | 23/12–10/01 |
| Valentine’s Day | `valentine` | Gregorian | 12–14/02 |
| International Women’s Day | `womens-day` | Gregorian | 07–08/03 |
| April Fools’ Day | `april-fools` | Gregorian | 01/04 |
| Giỗ Tổ Hùng Vương | `hung-kings` | Vietnamese lunar | 10/03 |
| Reunification Day and International Workers’ Day | `vietnam` | Gregorian | 29/04–01/05 |
| National Day | `vietnam` | Gregorian | 01–03/09 |
| Tết Trung Thu | `mid-autumn` | Vietnamese lunar | 12–16/08 |
| Halloween | `halloween` | Gregorian | 25–31/10 |
| Christmas | `christmas` | Gregorian | 10–28/12 |
| All other dates | `default` | Either | No seasonal decorations |

### Choosing a theme

1. Read the current date in Vietnam, regardless of the visitor’s location. Convert that date to the Vietnamese lunar calendar for the three lunar events. Use the regular month when a lunar month repeats.
2. Match the date against the event windows. Show only one seasonal theme. Birthday takes precedence over Tết on 16 February. Tết takes precedence over Valentine’s Day. If no window matches, use `default`.
3. Recheck at Vietnam midnight and when a background tab becomes visible again. Remove the previous decorations and restore the default reactions when the event ends.

The [calendar](../../src/components/seasonal/calendar.ts) runs in the browser and uses `@nghiavuive/lunar_date_vi` for Vietnamese lunar dates. It requires no external calendar API, scheduled job, database or annual redeployment. The site’s light or dark mode remains independent of the season.

### Calendar examples

| Vietnam date | Expected theme | Reason |
| --- | --- | --- |
| 28 December 2026 | `christmas` | Last day of Christmas decorations |
| 29 December 2026 and 1 January 2027 | `new-year` | One window spans two Gregorian years |
| 4 January 2027 | `default` | The New Year window has ended |
| 30 January 2027 | `lunar-new-year` | 23rd day of the last lunar month |
| 6 February 2027 | `lunar-new-year` | First day of the Year of the Goat, with fireworks and a special wish |
| 14 February 2027 | `lunar-new-year` | The ninth day of Tết overlaps Valentine’s Day |
| 16 February 2027 | `birthday` | Minh’s birthday follows the last day of Tết |
| 17 February 2027 | `default` | The birthday window has ended |
| 7 and 8 March 2027 | `womens-day` | Both days of the Women’s Day window |
| 16 April 2027 | `hung-kings` | Tenth day of the third lunar month |
| 15 September 2027 | `mid-autumn` | Full moon of the eighth lunar month |

These examples use the [2027 Vietnamese lunar calendar](https://tao.inti.foundation/ngay-le-am-lich). Run `node --test tests/seasonal.test.mjs` with Node.js 22.18+ to check the calendar boundaries, event priority and preview choices.

## Visual design

[Warp Speed Scroll](README.md#warp-speed-scroll) runs behind the seasonal scene. All events use the same scroll speed response, with darker trails in light mode. Selecting Default removes event artwork and keeps the star field. Reduced motion disables star trails across all themes.

The reaction menu loads only when a fine pointer is available. The [reaction gesture](../../src/components/radial-menu/gesture.ts) uses the nearest of six directions with the first emoji at the top. Losing focus cancels a pending gesture. Reduced motion suppresses page shake.

Store square 1024 × 1024 WebP portraits in [public/assets/avatars](../../public/assets/avatars/). The [path helper](../../src/data/assets.ts) uses the catalogue ID as the filename, for example `lunar-new-year.webp`. Both Vietnam windows use `vietnam.webp`. If an event portrait fails to load, `default.webp` replaces it while the event stays active. Selecting another event requests its own image.

Clothing and headwear are part of each photo. Frames, badges and speech bubbles sit around the portrait and leave the face visible. On small screens the fish and rabbit sit higher along the edge of the frame to clear the badge. Themes without a cursor effect keep the existing cursor.

### Cat charms

The [virtual pet](../virtual-pet/README.md) follows the same season as the portrait. Auto, the calendar and preview links all update its ear charm. Default leaves its ears bare. At Halloween and Christmas the cat looks for a spot above the pumpkins or gifts. The [charm catalogue](../../src/components/effects/virtual-pet.tsx) uses the seasonal IDs. To remove seasonal behaviour from the pet, use the regular section edges and remove its seasonal hook, type import, catalogue and charm.

| Event | Charm | Event | Charm |
| --- | --- | --- | --- |
| New Year | Sparkler | Birthday | Party popper |
| Lunar New Year | Lucky envelope | Valentine’s Day | Heart |
| Women’s Day | Blossom | April Fools’ Day | Fish |
| Hung Kings Festival | Drum | Vietnam | Gold star |
| Mid-Autumn Festival | Lantern | Halloween | Pumpkin |
| Christmas | Christmas tree | Default | None |

### Workspace decorations

The wooden frame beside the calendar uses the same [local portrait](../../src/data/assets.ts) as the hero for all eleven events and Default. The [room](../../src/components/sections/workspace/room.ts) shows the event symbol while the image loads and retries with the default portrait if an event image fails. The separate print on the side wall keeps its event symbol.

The [shared device controls](../workspace/README.md#shared-controls) in MinhOS Settings, MacBook Control Center and iPhone Settings use the same Auto, Default and enabled events as the header and first-person calendar. The wallpaper is independent of the season. Opening Photos from the iPhone lock screen or Dock starts with the current portrait, then lets visitors view the default and event images without selecting a new season. The iPhone on the desk shows the event symbol and the local time in Vietnam.

Rotating, zooming and taking the [room tour](../workspace/README.md#room-tour) preserve the selected season. The tour frames the current portrait and decorations. Changing seasons keeps the camera angle. The clock shows Vietnam time during previews. The skyline follows [Ho Chi Minh City weather](../workspace/README.md#weather) independently of the selected event. Dark mode shows stars when the sky permits and falls back to stars and rain when weather data is unavailable.

The [workspace](../workspace/README.md) follows the same resolved season as the portrait. The wall print and calendar accent change for every event. The printed date stays on the current day in Vietnam, including during previews. The sideboard holds a Christmas tree, a birthday cake, yellow blossoms for Lunar New Year or pink flowers for Valentine’s Day and Women’s Day. Other events keep the potted plant. Preview the room with [Christmas](https://nvminh162.id.vn/?season=christmas#workspace) or [Lunar New Year](https://nvminh162.id.vn/?season=lunar-new-year#workspace).

### Island guide

In [Developer mode](../developer-mode/README.md), Minh greets visitors in the same outfit as the hero portrait. The island reads the active season through `useSeasonalTheme` and resolves the local portrait through `portraitPath`, including the default portrait. Opening the island preserves the current selection.

### Logo finishes

The [event registry](../../src/components/seasonal/seasonal-overlays.tsx) applies each event’s `logoTint` to the [NVM home link](../../src/components/header/home-logo.tsx) through `--logo-tint`. Auto and manual previews use the same colours. Returning to Default restores the steel finish. The [logo styles](../../src/components/header/home-logo.module.css) control the lighting and motion independently of the calendar.

Seasonal backgrounds remain visible behind the orbits in [Skill Universe](../skills/README.md). The central NVM mark and planet colours stay the same across events.

| Event | Finish | Event | Finish |
| --- | --- | --- | --- |
| New Year | Gold | Birthday | Amethyst |
| Lunar New Year | Amber | Valentine’s Day | Rose |
| Women’s Day | Lilac | April Fools’ Day | Turquoise |
| Hung Kings Festival | Bronze | Vietnam | Vermilion |
| Mid-Autumn Festival | Jade | Halloween | Copper orange |
| Christmas | Ice blue with gold stars | Default | Steel |

### New Year

A gold frame surrounds the New Year portrait of Minh in a navy suit. A speech bubble displays one of eight [English wishes](../../src/components/seasonal/new-year.tsx), chosen at random when New Year opens. The wish stays the same while scrolling, switching colour modes or counting down. Reloading the page or reactivating the event draws again and can repeat a wish.

The separate badge below the portrait uses the year of the date in Vietnam, including in a preview. For example, a preview on 26 December 2026 reads “Welcome 2026”. On 31 December the badge counts down to 2027. At midnight it switches to “Happy New Year 2027” through 3 January. The badge is informational. To restore the original portrait, background and reactions, choose **Default** in the header calendar menu.

The [fixed background](../../src/components/seasonal/celebration.module.css) sits behind all homepage sections. Fireworks bloom along the sides, [gold ribbons](../../src/components/seasonal/gold-ribbon.svg) shimmer in the lower corners and confetti falls around the edges. The background ignores pointer input. Gold confetti uses fewer particles on mobile and stops when the tab is hidden. Reduced motion disables the seasonal animations and confetti.

### Birthday

The [Birthday theme](../../src/components/seasonal/birthday.tsx) runs for one day each year, from midnight on 16 February to midnight on 17 February in Vietnam. If the Tết window is still active on 17 February, Auto resumes Tết. The badge always reads “Happy Birthday 16/02/2004”, including in previews.

[Balloons](../../src/components/seasonal/balloons.svg) and falling confetti frame each section. Select the [cake](../../src/components/seasonal/birthday-cake.svg) beside the portrait by mouse, touch or keyboard to blow out the three candles, launch confetti and reveal a random message from Minh. Select it again to relight the candles. Reduced motion keeps the candle and message controls available with static balloons and no confetti.

### Lunar New Year

The Tết portrait shows Minh in a red áo dài and khăn đóng. The badge pairs the year in Vietnam with its Vietnamese zodiac animal, including the Buffalo and Cat. The entire event window falls in the Gregorian year of the incoming Tết. A preview on 26 December 2026 reads “Tết 2026 · Year of the Horse”. From 30 January through 15 February 2027 the badge reads “Tết 2027 · Year of the Goat”, including the days before lunar midnight.

The speech bubble draws one of eight English wishes when the theme opens. At midnight in Vietnam on the first day of the first lunar month, fireworks appear and the bubble switches to a Lunar New Year greeting. On the second day the regular wish returns. Previews use the actual date in Vietnam.

The [Tết scene](../../src/components/seasonal/lunar-new-year.module.css) frames each section with swinging [lanterns](../../src/components/seasonal/lantern.svg), pink peach blossoms and [yellow apricot blossoms](../../src/components/seasonal/blossoms.svg). Flowers and lucky envelopes drift down the sides at lower density on mobile. Reduced motion keeps the lanterns, frame and any fireworks static and hides falling items.

### Valentine’s Day

A rose frame matches the rose on Minh’s lapel. A heart beside “Happy Valentine’s Day” sits in the badge below the portrait. The speech bubble picks one of eight [English wishes](../../src/components/seasonal/valentine.tsx) when the theme opens and keeps it while scrolling or switching colour modes.

A soft pink glow and [ribbon hearts](../../src/components/seasonal/heart-ribbon.svg) frame all homepage sections. Hearts float up the sides at half density on mobile. With a fine pointer, mouse movement leaves a short trail of hearts that fade in under half a second. The trail ignores touch input. Reduced motion keeps the background hearts still and disables the trail.

### International Women’s Day

Minh wears a grey suit with a pink tulip on the lapel. The lilac frame carries a “Happy Women’s Day” badge. The speech bubble picks one of eight [English wishes](../../src/components/seasonal/womens-day.tsx) when the theme opens.

[Tulips](../../src/components/seasonal/tulips.svg) frame the lower corners as pink and lilac petals fall along the sides of every homepage section. Small screens show half as many petals. Clicking or tapping an open area makes a [rose](../../src/components/seasonal/rose.svg) open, rise and fade behind the content. A new click restarts the bloom. Reduced motion keeps the tulips, stops the petals and disables the bloom.

### April Fools’ Day

On [April Fools’ Day](../../src/components/seasonal/april-fools.tsx), clownfish and rising bubbles frame the page. Select the fish beside the portrait by mouse, touch or keyboard to cycle through six fish jokes. The face stays clear. The bubbles stop and the fish stay still with reduced motion.

### Hung Kings Festival

The [Hung Kings Festival](../../src/components/seasonal/hung-kings.tsx) places a deep red “Hung Kings Festival” badge with a bronze border below the portrait of Minh in a dark blue áo dài. The portrait has no headwear or speech bubble. Two Đông Sơn drum motifs sit at opposite corners and [Chim Lạc birds](../../src/components/seasonal/lac-bird.svg) glide slowly along the margins. Reduced motion keeps the birds still. The cursor and reactions remain unchanged.

### Vietnam

The [Vietnam](../../src/components/seasonal/vietnam.tsx) portrait shows Minh in a nón lá and a red shirt with a yellow star. The [national flag](../../src/components/seasonal/vietnam-flag.svg) appears near the top left. Gold stars drift along the edges, red and gold fireworks bloom on opposite sides and red silk frames the bottom. Both holiday windows share one preview and one reaction palette.

### Mid-Autumn Festival

The [Mid-Autumn Festival](../../src/components/seasonal/mid-autumn.tsx) places a [jade rabbit](../../src/components/seasonal/jade-rabbit.svg) beside the portrait. A full moon, soft clouds, a red lantern and a [star lantern](../../src/components/seasonal/star-lantern.svg) frame the page. The lanterns and rabbit stay still with reduced motion.

### Halloween

The [Halloween](../../src/components/seasonal/halloween.tsx) portrait features a bat pin on a black jacket. Bats cross the corners above carved pumpkins. An orange and purple glow follows mouse movement behind the content on devices with a fine pointer. Touch input skips the glow. Reduced motion keeps the bats still and disables the glow.

### Christmas

For [Christmas](../../src/components/seasonal/christmas.tsx), [lights](../../src/components/seasonal/lights.svg) hang below the header and [stars](../../src/components/seasonal/logo-stars.svg) surround the ice-blue logo in both colour modes. Minh wears a red Santa coat and hat. Snowflakes of different sizes drift at different speeds above evergreen trees and presents. Mobile screens show half as many flakes. Reduced motion stops snowfall and keeps the lights steady.

### Event designs

| Theme | Portrait | Scene and interaction | Reaction palette |
| --- | --- | --- | --- |
| `new-year` | Shimmering gold frame and a speech bubble with a random wish | Gold ribbons, confetti and fireworks across all sections. Count down to midnight on 31 December, then show the new year. | 🎆 🎇 🎉 🥂 🍾 ✨ |
| `birthday` | Party hat, birthday badge and an interactive cake beside the portrait | Balloons, confetti and a message when visitors blow out the candles. | 🎂 🥳 🎈 🎁 🎉 🌟 |
| `lunar-new-year` | Traditional khăn đóng | Falling yellow apricot and peach blossoms, red lanterns and lucky envelopes. Show the Vietnamese zodiac animal for the incoming lunar year, with fireworks and a greeting at midnight. | 🧧 🌸 🍊 🏮 💰 🐉 |
| `valentine` | Rose frame and a random wish | Floating hearts, ribbon hearts, a soft pink glow and a short mouse trail. | ❤️ 💘 🌹 💌 🧸 💝 |
| `womens-day` | Tulip lapel pin, lilac frame and a random wish | Falling rose and tulip petals, corner tulips and a rose that blooms on click or tap. | 🌹 🌷 🌸 💐 🌻 💖 |
| `april-fools` | Blue shirt with a fish motif and a clickable fish on the frame | Occasional fish and bubbles. Select the fish for another joke. Avoid fake errors or disruptive controls. | 🐟 🤡 😂 🐠 🤣 🙃 |
| `hung-kings` | Dark blue áo dài with a drum motif and a festival badge below the portrait | Subtle Đông Sơn drum patterns and slow Chim Lạc motifs in bronze, antique gold and deep red. | Default |
| `vietnam` | Nón lá | Vietnamese flag, drifting gold stars and red and gold fireworks. | 🇻🇳 ⭐ ❤️ 🪷 🕊️ 🌾 |
| `mid-autumn` | Teal áo dài with a star lantern | A full moon, clouds, lanterns and star lanterns against the existing sky. Place a jade rabbit beside the portrait. | 🌕 🐇 🥮 ⭐ 🏮 🍵 |
| `halloween` | Black jacket with a bat pin | Passing bats, pumpkins, corner cobwebs and an orange and purple cursor glow. | 🎃 👻 🦇 💀 🕷️ 🍬 |
| `christmas` | Santa coat and hat | Snowflakes with varied size, speed and drift, header lights, stars on the home link around the NVM logo and gifts. | 🎄 🎅 ❄️ 🎁 ⛄ 🦌 |
| `default` | Original portrait with a compact `#OpenToWork` speech bubble and green dot | Existing background, logo and cursor. | ❤️ 😂 😮 😢 😡 🔥 |

## Preview URLs

Direct links with `/?season=<theme-id>` open an enabled event once. The seasonal hook reads and removes only the `season` parameter, preserving the section and other parameters. The logo, [navigation menu](../../src/components/header/nav/body/body.tsx) and [hero links](../../src/components/sections/hero.tsx) use native anchors on the homepage so section changes keep the cleaned URL. Unknown or disabled IDs fall back to **Auto**.

| Example | Intended result |
| --- | --- |
| `/` | Select the theme from the calendar |
| `/?season=new-year` | Show New Year regardless of the date |
| `/?season=birthday` | Celebrate Minh’s birthday and try blowing out the candles |
| `/?season=lunar-new-year` | Show Tết with the zodiac for the current year in Vietnam |
| `/?season=valentine` | Show Valentine’s Day even during Tết |
| `/?season=womens-day` | Show Women’s Day with a tulip lapel pin and corner tulips |
| `/?season=april-fools` | Show the fish and its jokes |
| `/?season=hung-kings` | Show the festival badge below the portrait, bronze drums and Chim Lạc birds |
| `/?season=vietnam` | Preview either Vietnamese national holiday window |
| `/?season=mid-autumn` | Show the moon, lanterns and jade rabbit |
| `/?season=halloween` | Show the Halloween decorations |
| `/?season=new-year#projects` | Open Projects with New Year reactions and retain the preview when returning to the hero |
| `/?season=christmas` | Show Christmas with snow, gifts and header lights |
| `/?season=unknown` | Fall back to Auto |
| `/?season=default` | Show the `#OpenToWork` bubble without seasonal decorations, even during a holiday |

Selecting **Auto** or reloading restores calendar selection. A preview never changes the theme for other visitors.

## Interaction and accessibility

- Keep decorations clear of text, navigation, sticky headings, project cards and PDF controls. Decorative layers must pass pointer events through to the page.
- Keep the existing right-drag gesture. A theme changes the six reaction choices without changing how visitors select one.
- Offer a way to turn off seasonal effects independently of the light and dark toggle. Respect `prefers-reduced-motion`. Selecting an event never starts, stops or changes the volume of the [background music](../music/README.md).
- Reduce particle density on mobile. Load artwork only for the selected theme and stop inactive animations.
- Reuse the existing 2D canvas for falling particles and `canvas-confetti` for bursts where practical. Keep interactive elements at the edge of the circular crop. GSAP, Motion and Lottie are available for more complex movement.
