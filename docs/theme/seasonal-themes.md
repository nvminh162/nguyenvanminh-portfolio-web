# Seasonal themes

**New Year** is available in both colour modes. The other nine events are designs only. The [theme guide](README.md) explains how to preview or dismiss the active event.

## Feature boundaries and removal

Seasonal behaviour lives in [src/components/seasonal/](../../src/components/seasonal/). The [homepage overlays](../../src/components/seasonal/seasonal-overlays.tsx) resolve the active season independently of the development selector.

| Responsibility | Integration rule |
| --- | --- |
| Calendar and preview | The [catalogue](../../src/components/seasonal/config.ts) defines IDs, names, dates and priority in array order. Set an event's `enabled` flag to `true` with its implementation. The [hook](../../src/components/seasonal/use-seasonal-theme.ts), menu and URL validation use the same filtered list. |
| Development selector | The [header](../../src/components/header/header.tsx) loads the [selector](../../src/components/seasonal/seasonal-selector.tsx) immediately left of the light/dark button in development only. It uses [Button](../../src/components/ui/button.tsx) and [DropdownMenu](../../src/components/ui/dropdown-menu.tsx) with radio items. |
| Colour mode | Leave the [light/dark toggle](../../src/components/theme/funny-theme-toggle.tsx), its preference and `next-themes` independent. Switching seasons must preserve the selected colour mode, and vice versa. |
| Visual effects | [AppOverlays](../../src/components/app-overlays.tsx) mounts the seasonal overlays on the homepage. They provide optional items to the radial menu and dynamically load [New Year](../../src/components/seasonal/new-year.tsx). React portals attach decorations to the hero and its portrait frame. The original particle canvas and cursor remain independent. |

### Selector behaviour

- The **Season** button displays the current choice on desktop and a calendar icon on mobile. Its menu shows **Auto**, **Default** and one entry per enabled theme. Both national holidays share one Vietnam entry. A radio indicator marks the selection. Use the arrow keys and Enter to select or Escape to close.
- **Auto** removes only `season` and follows the calendar. **Default** sets `season=default` and suppresses decorations even during an event. A named choice uses the [preview URL](#preview-urls) for that theme.
- Preserve the current section, scroll position and unrelated query parameters. The [section scroll handler](../../src/components/animated-background.tsx) must preserve the query string when it writes a hash. Keep this URL handling generic.
- The preview lives only in the URL. Unknown and disabled theme IDs fall back to Auto.

### Removing the feature

**Remove only the selector.** Remove the conditional dynamic import and render site from the header. The hook and calendar have no dependency on the selector.

**Remove all seasonal behaviour.** Disconnect the selector and replace the seasonal boundary in `AppOverlays` with the original homepage `<RadialMenu />`. Remove the portrait frame ID, seasonal module and seasonal tests. The original portrait, particle background, cursor, six reactions and colour toggle work without seasonal settings or a seasonal provider.

Keep this specification and the [theme guide](README.md) in sync with any change to these boundaries. Document the actual integration points when they exist.

## Calendar

The design covers **11 event windows, 10 seasonal themes and one default appearance**. Both Vietnamese national celebrations share `vietnam`. Each window specifies when the website shows decorations.

The table uses **day/month** and Vietnam time (`Asia/Ho_Chi_Minh`, UTC+7). The catalogue stores zero-padded `MM-DD` pairs for comparison. Both endpoints are inclusive. A range such as 29/12–03/01 crosses the year boundary in its own calendar.

| Occasion | Theme ID | Calendar | Active dates |
| --- | --- | --- | --- |
| New Year | `new-year` | Gregorian | 29/12–03/01 |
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
2. Match the date against the event windows. Show only one seasonal theme. Tết takes precedence over Valentine’s Day. If no window matches, use `default`.
3. Recheck at Vietnam midnight and when a background tab becomes visible again. Remove the previous decorations and restore the default reactions when the event ends.

The [calendar](../../src/components/seasonal/calendar.ts) runs in the browser and uses `@nghiavuive/lunar_date_vi` for Vietnamese lunar dates. It requires no external calendar API, scheduled job, database or annual redeployment. The site’s light or dark mode remains independent of the season.

### Calendar examples

| Vietnam date | Expected theme | Reason |
| --- | --- | --- |
| 28 December 2026 | `christmas` | Last day of Christmas decorations |
| 29 December 2026 and 1 January 2027 | `new-year` | One window spans two Gregorian years |
| 4 January 2027 | `default` | The New Year window has ended |
| 30 January 2027 | `lunar-new-year` | 23rd day of the last lunar month |
| 14 February 2027 | `lunar-new-year` | The ninth day of Tết overlaps Valentine’s Day |
| 16 February 2027 | `default` | Both windows have ended |
| 16 April 2027 | `hung-kings` | Tenth day of the third lunar month |
| 15 September 2027 | `mid-autumn` | Full moon of the eighth lunar month |

These examples use the [2027 Vietnamese lunar calendar](https://tao.inti.foundation/ngay-le-am-lich) and assume all themes are enabled. Run `node --test tests/seasonal.test.mjs` with Node.js 22.18+ to check the full catalogue independently of which effects are enabled.

## Visual design

The design preserves the existing typography, content and layout. Accessories sit over the portrait and scale with its frame. The original GitHub image stays unchanged. Themes without a cursor effect keep the existing cursor.

New Year shows the upcoming year on the glasses and a welcome badge. On 31 December the badge counts down in Vietnam time. From 1 through 3 January it reads “Happy New Year” with the new year. The **×** button sets `season=default` and restores the original portrait and reactions. The [fireworks](../../src/components/seasonal/new-year.module.css) stay static with reduced motion. Gold confetti uses fewer particles on mobile and stops when the hero leaves the viewport, the tab is hidden or reduced motion is enabled.

| Theme | Portrait | Scene and interaction | Reaction palette |
| --- | --- | --- | --- |
| `new-year` | Glasses showing the incoming year | Gold confetti and fireworks. Count down to midnight on 31 December, then show the new year. | 🎆 🎇 🎉 🥂 🍾 ✨ |
| `lunar-new-year` | Traditional khăn đóng | Falling yellow apricot and peach blossoms, red lanterns and lucky envelopes. Show the Vietnamese zodiac animal for the incoming lunar year, with fireworks and a greeting at midnight. | 🧧 🌸 🍊 🏮 💰 🐉 |
| `valentine` | Heart-shaped glasses | Floating hearts, a soft pink glow and a short heart trail behind the pointer. | ❤️ 💘 🌹 💌 🧸 💝 |
| `womens-day` | Flower crown | Rose and tulip petals, small corner flowers and a bloom on interaction. | 🌹 🌷 🌸 💐 🌻 💖 |
| `april-fools` | Novelty glasses and moustache | Occasional fish and bubbles. The portrait hides a playful surprise. Avoid fake errors or disruptive controls. | 🐟 🤡 😂 🐠 🤣 🙃 |
| `hung-kings` | Original portrait | Subtle Đông Sơn drum patterns and slow Chim Lạc motifs in bronze, antique gold and deep red. Keep the presentation understated. | Default |
| `vietnam` | Nón lá | Vietnamese flag, drifting gold stars and red and gold fireworks. | 🇻🇳 ⭐ ❤️ 🪷 🕊️ 🌾 |
| `mid-autumn` | Jade rabbit ears | A full moon, clouds, lanterns and star lanterns against the existing sky. Place a jade rabbit beside the portrait. | 🌕 🐇 🥮 ⭐ 🏮 🍵 |
| `halloween` | Witch hat | Passing bats, pumpkins, corner cobwebs and an orange and purple cursor glow. | 🎃 👻 🦇 💀 🕷️ 🧛 |
| `christmas` | Santa hat | Snowflakes with varied size, speed and drift. Add header lights, snow on the NVM logo, stars and gifts. | 🎄 🎁 🎅 ⛄ 🦌 ❄️ |
| `default` | Original portrait | Existing background, logo and cursor. | ❤️ 😂 😮 😢 😡 🔥 |

## Preview URLs

Use `/?season=<theme-id>` to preview an enabled theme outside its normal dates. A preview applies only to the current URL and survives section navigation. The selector and direct links both accept New Year. A preview changes the event while keeping the actual Vietnam date and time.

| Example | Intended result |
| --- | --- |
| `/` | Select the theme from the calendar |
| `/?season=new-year` | Show New Year regardless of the date |
| `/?season=new-year#projects` | Open Projects with New Year reactions and retain the preview when returning to the hero |
| `/?season=christmas` | Fall back to Auto while Christmas is disabled |
| `/?season=default` | Show the original portfolio even during a holiday |

Removing the parameter restores calendar selection. A preview never changes the theme for other visitors.

## Interaction and accessibility

- Keep decorations clear of text, navigation, sticky headings, project cards and PDF controls. Decorative layers must pass pointer events through to the page.
- Keep the existing right-drag gesture. A theme changes the six reaction choices without changing how visitors select one.
- Offer a way to turn off seasonal effects independently of the light and dark toggle. Respect `prefers-reduced-motion` and avoid autoplay audio.
- Reduce particle density on mobile. Load artwork only for the selected theme and stop inactive animations.
- Reuse the existing 2D canvas for falling particles and `canvas-confetti` for bursts where practical. SVG or transparent WebP accessories can sit outside the circular crop. GSAP, Motion and Lottie are available for more complex movement.
