# Background music

The speaker in [My Workspace](../workspace/README.md) toggles the same player without opening the volume panel. MinhOS Music, MacBook Control Center and the iPhone use the header’s track title and [shared playback controls](../../src/components/sections/workspace/minhos/use-track.ts) for volume, playback and seeking. Tap the Dynamic Island on the iPhone to pause playback, including on the lock screen. Closing a device leaves the player running. All volume controls share the header’s level, including when the browser needs Web Audio for volume adjustment.

Select the header speaker to open the volume panel and start **Hello Vietnam**. Opening the panel during playback keeps the song playing. Use **Pause** and **Play** inside the panel to pause and resume from the same position. The song loops at the end.

Drag the slider from 0% to 100% or use the arrow keys for one-percent steps. A crossed-out speaker indicates paused playback or zero volume. Select the speaker again, tap outside the panel or press Escape to close it without changing playback.

The [header player](../../src/components/header/background-music.tsx) requests the [MP3](../../public/assets/sounds/hello-vietnam.mp3) only when playback is requested. Page sections, seasonal events and colour changes share the same player. The volume slider leaves [reaction sounds](../../src/hooks/use-sounds.ts) unchanged. Reloading the page turns music off and resets the volume to 50%.
