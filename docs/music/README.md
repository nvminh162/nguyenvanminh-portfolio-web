# Background music

Select the speaker in the header to play or pause **Hello Vietnam**. Sound waves indicate playback with the volume above zero. A crossed-out speaker indicates paused playback or zero volume. The song resumes from the same position and loops at the end.

The arrow beside the speaker opens a volume slider from 0% to 100%. Set the volume before or during playback. The arrow keys adjust it in one-percent steps. Escape closes the panel. Setting the level to zero silences the song while playback continues.

The [header player](../../src/components/header/background-music.tsx) requests the [MP3](../../public/assets/sounds/hello-vietnam.mp3) only when playback is requested. Page sections, seasonal events and colour changes share the same player. The volume slider leaves [reaction sounds](../../src/hooks/use-sounds.ts) unchanged. Reloading the page turns music off and resets the volume to 50%.
