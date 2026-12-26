# Seasonal themes

**Design specification.** This document defines the seasonal behaviour of the portfolio. For features available on the website, see the [theme guide](README.md). The preview URLs below are examples of the intended interface.

## Calendar

The design covers **11 event windows, 10 seasonal themes and one default appearance**. Both Vietnamese national celebrations share `vietnam`. Each window specifies when the website shows decorations.

All dates use **day/month** and Vietnam time (`Asia/Ho_Chi_Minh`, UTC+7). Both endpoints are inclusive. A range such as 29/12–03/01 crosses the year boundary in its own calendar.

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

The calendar runs in the browser. It requires no external calendar API, scheduled job, database or annual redeployment. The site’s light or dark mode remains independent of the season.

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

These examples use the [2027 Vietnamese lunar calendar](https://tao.inti.foundation/ngay-le-am-lich). The recurring rules above determine the dates in other years.

## Visual design

The design preserves the existing typography, content and layout. Accessories sit over the portrait and scale with its frame. The original GitHub image stays unchanged. Themes without a cursor effect keep the existing cursor.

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

Use `/?season=<theme-id>` to preview a theme outside its normal dates. The ID comes from the calendar table. A preview applies only to the current URL and should survive section navigation.

| Example | Intended result |
| --- | --- |
| `/` | Select the theme from the calendar |
| `/?season=christmas` | Show Christmas regardless of the date |
| `/?season=lunar-new-year#projects` | Open Projects with Tết decorations |
| `/?season=default` | Show the original portfolio even during a holiday |

Removing the parameter restores calendar selection. A preview never changes the theme for other visitors.

## Interaction and accessibility

- Keep decorations clear of text, navigation, sticky headings, project cards and PDF controls. Decorative layers must pass pointer events through to the page.
- Keep the existing right-drag gesture. A theme changes the six reaction choices without changing how visitors select one.
- Offer a way to turn off seasonal effects independently of the light and dark toggle. Respect `prefers-reduced-motion` and avoid autoplay audio.
- Reduce particle density on mobile. Load artwork only for the selected theme and stop inactive animations.
- Reuse the existing 2D canvas for falling particles and `canvas-confetti` for bursts where practical. SVG or transparent WebP accessories can sit outside the circular crop. GSAP, Motion and Lottie are available for more complex movement.
