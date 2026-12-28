# My Workspace

Open [Workspace](http://127.0.0.1:3000/#workspace) from the menu or scroll past Contact to the last section. Hover over an object to reveal its action or use the labelled shortcuts beside the room. Each shortcut and its object share one focus target. Tab through the shortcuts and press Enter to activate one.

## Camera

The framed photo between the NVM logo and calendar matches the [active seasonal portrait](../theme/seasonal-themes.md#workspace-decorations). Choose **Season** to change the outfit or **Default** for the original black polo.

Drag to turn the room or focus the canvas and use the arrow keys. Use the magnifiers to zoom. **Explore** brings the desk closer and enables wheel zoom over the scene. Vertical swipes normally scroll the page. In Explore, dragging vertically changes the viewing angle. Use **Done**, **Reset view**, Escape or a double-click on the background to restore the starting view and normal scrolling.

The camera follows the mouse slightly. Hover near the chair to turn it. The monitor and MacBook display animated code, the desk keyboard cycles through colours, steam rises from the coffee and plants sway. A ginger kitten naps on the Mac Studio on the low oak stand and hops onto the desk. Select **Pet kitten** or tap the kitten in either spot to see it lift its head and lean into your hand. A heart and a short reply also work in Walk. Reduced motion keeps the reply and a still heart. The wall clock and iPhone display Vietnam time. Reduced motion keeps manual controls available and skips the camera approach, boot delay and ambient animation.

## Room tour

If you scroll past the scene, **Pet kitten** and **Room tour** bring it back into view below the header. Select **Room tour** to glide past the window and MacBook, the monitor and portrait, then the Mac Studio and iPhone. The [camera](../../src/components/sections/workspace/orbit-view.ts) returns to your previous angle and zoom after about 18 seconds. Select **Stop tour** or press Escape to return early. Dragging, rotating, zooming or opening a device interrupts the tour. Reduced motion holds a still view of the desk until you stop. The tour requires WebGL.

## Weather

The window shows current conditions in Ho Chi Minh City in both the desk view and Walk. The [weather label](../../src/components/sections/workspace/weather.tsx) shows the temperature rounded to the nearest degree Celsius and groups conditions into clear, partly cloudy, cloudy, fog, rain and thunderstorms. Storms use a fixed lightning bolt to avoid flashes. Narrow Walk headers keep the source links and leave the full reading in the main section.

The [weather route](../../src/app/api/weather/route.ts) requests a fixed location from [Open-Meteo](https://open-meteo.com/) without asking for the visitor's location. The room checks when visible, when the tab returns and every 15 minutes while visible. Successful responses can be cached for 15 minutes. If the service is unavailable or returns an unsupported condition, the reading disappears and the original sky returns with clouds by day and stars and rain at night. Weather updates preserve the camera position and refresh the window even with reduced motion.

Weather data from Open-Meteo is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free endpoint is for [non-commercial use](https://open-meteo.com/en/terms).

## Walk

Choose **Walk** for a first-person view. Drag to look around or use the arrow keys. Move with WASD or hold the directional buttons. The desk, chair, Mac Studio stand and sideboard bound the walking area. Choose **Sit down** to face the monitor or **Stand up** to return to the aisle. Select a marker or press E to activate the highlighted object. Escape or Close returns to the main page.

## Focus

Choose **Focus** for a 25-minute session or **Break** for a five-minute rest. Start, pause, resume or reset the [timer](../../src/components/sections/workspace/focus.tsx). Closing the panel leaves the countdown on the shortcut, so you can use a device while it runs. A session ends silently and waits for you to choose what comes next. Reloading clears the timer.

## Badges

Open **Badges** to view the [collection](../../src/components/sections/workspace/achievements.tsx). Earn one badge each for petting the kitten, taking a coffee break, opening MinhOS, opening the MacBook, opening the iPhone and finishing a 25-minute focus session. Repeating an action never adds a duplicate. A five-minute break does not count as a focus session.

The browser stores only earned badge IDs under `portfolio:workspace-badges` in local storage. If storage is blocked, the collection lasts until reload. Badges work with the labelled shortcuts even without WebGL.

## Shared controls

Use **Settings** in MinhOS or on the iPhone, or the sliders icon in the MacBook menu bar, to change all three devices. Choose Wave, Dusk, Ocean, Forest or Bay. The [wallpaper](../../src/components/sections/workspace/wallpaper.tsx) stays selected when switching devices. The light and dark controls and [seasonal selector](../theme/README.md) also update the rest of the site.

All three devices share the header’s [music player](../music/README.md), including playback position and volume. Closing a device leaves the music playing. Reloading restores Wave and Auto and leaves the player paused at 50% volume. Drafts, terminal history and app windows belong to the device that opened them.

## MinhOS

Select the monitor or **Open MinhOS**, then **Power on MinhOS**. Use the Apple menu for **System Settings…** or **Shut down MinhOS**. Choose an app from **Go** or the Dock. A dot under a Dock icon marks an open app. Select it again to minimize or restore the window.

The red button closes the app and clears its local state. Yellow minimizes it. On wider screens, green or a double-click on the title bar toggles maximization. Drag the title bar to move a window. Small screens show one app at a time. Use **Window** to switch between open apps or **Show desktop** to minimize them all. Shutting down, pressing Escape on the desktop or leaving the desktop clears open windows, unsent drafts and editor changes.

| App | Interaction |
| --- | --- |
| Files | Browse projects and skills, open the resume or follow a section link. |
| Terminal | Type `help`, `whoami`, `skills`, `projects`, `clear` or an app ID. This simulated terminal handles only built-in commands. |
| Code | Edit the local `profile.ts` example and reset it. The editor never runs or saves code. |
| Browser | Step through project previews and open their external repositories. |
| Music | Play, pause, seek or adjust the shared [music player](../music/README.md). |
| Resume | Read, zoom or download the same PDF as the Resume section. |
| Mail | Send a real message through the [portfolio contact form](../contact/README.md). |
| Settings | Choose a desktop wallpaper or change the site’s colour mode and [season](../theme/README.md). |

## MacBook

Select the laptop or **Open MacBook** to edit a local copy of `profile.ts`. Its initial contents come from the portfolio profile and project list. The GitHub link in the toolbar opens Minh’s profile in a new tab.

On wide screens, **Split** shows Code and Terminal together. Choose either pane to give it the full screen. Below 820 px, switch between **Code** and **Terminal**. The draft and command history survive layout changes. **Reset** restores the original profile. Closing the MacBook clears the draft and history.

Type a command or use a shortcut in the simulated terminal. Try editing the name in Code, then enter `cat profile.ts` to print the draft. The editor never runs code, writes files or changes the live portfolio.

| Command | Result |
| --- | --- |
| `help` | List the available commands. |
| `whoami`, `skills`, `projects` | Read the published portfolio data. |
| `cat profile.ts` | Print the current draft as plain text. |
| `code` | Focus the editor. |
| `clear` | Clear the terminal history. |

## Phone

Select **Open iPhone**. Swipe up or activate **Unlock iPhone** to see the simulated Face ID animation. It uses no camera or biometric data. Reduced motion skips the animation. The lock screen also has shortcuts to Contacts and Photos. Tap the bottom bar or **Back to home** to leave an app. Choose **Lock** to see the clock.

Tap the signal icons in the upper right or swipe down from them to open **Control Center**. Adjust music, switch colour mode or lock the phone. Open **Settings** from Control Center or the profile card to change the season and manage notifications for this phone session.

The lock screen notification opens Photos for the current season or Control Center while music plays. Dismiss it with **×** or turn off **Lock screen notifications** in Settings. These notifications appear only inside the simulated phone and require no browser permissions.

The simulated iPhone uses the site's [profile](../../src/data/config.ts) and [contact links](../../src/data/contact.tsx). Contacts offers email, telephone and a shortcut to Contact. Social lists the same public links as Contact. Photos starts with the active portrait and lets you browse all twelve outfits independently of the site theme. The music widget shares playback, position and volume with MinhOS and the header. Tap the Dynamic Island during playback to pause music from any screen.

## Shortcuts

| Object | Action |
| --- | --- |
| Monitor | Start MinhOS |
| MacBook | Open the code editor and terminal |
| Book | View the Resume section |
| iPhone | Open the lock screen |
| Speaker | Play or pause the [header player](../music/README.md) |
| Lamp | Switch between day and night across the site |
| Calendar | Choose a [season](../theme/seasonal-themes.md#workspace-decorations) |
| Cup | Reveal a coffee break message |
| Kitten | Pet the ginger kitten |

## Rendering

The [workspace component](../../src/components/sections/workspace/index.tsx) loads the [Three.js room](../../src/components/sections/workspace/room.ts) within 300 px of the section. The [camera controller](../../src/components/sections/workspace/orbit-view.ts) projects the nine targets onto the scene as the camera moves. The [artwork](../../src/components/sections/workspace/art.ts) uses canvas textures for screens, wood grain, the calendar, skyline and wall art. The renderer groups solid parts by assembly and reuses the shadow map. It stops animation when the section or tab is hidden.

The [walk controller](../../src/components/sections/workspace/walk-view.ts) reuses the scene, canvas and WebGL context with a perspective camera. The room stops rendering while a device is open. The [desktop](../../src/components/sections/workspace/minhos/index.tsx), [apps](../../src/components/sections/workspace/minhos/apps.tsx), [MacBook](../../src/components/sections/workspace/macbook.tsx) and [phone](../../src/components/sections/workspace/phone/index.tsx) load on demand. MinhOS and the MacBook share the [editor and terminal components](../../src/components/sections/workspace/developer-tools.tsx) with separate session state.

Without WebGL 2 the room uses the [static menu preview](../../public/assets/nav-link-previews/workspace.webp). All three devices and the labelled shortcuts remain usable. Without JavaScript the four navigation links remain available.
