# Background music

Select the music note in the header to play **Hello Vietnam**. Select Pause to stop playback and resume from the same position later. The song loops when it reaches the end.

The arrow beside the note opens a volume slider from 0% to 100%. Set the volume before or during playback. The arrow keys adjust it in one-percent steps. Escape closes the panel. Setting the level to zero silences the song while playback continues.

The [header player](../../src/components/header/background-music.tsx) requests the [MP3](../../public/assets/sounds/hello-vietnam.mp3) only when playback is requested. Page sections, seasonal events and colour changes share the same player. The volume slider leaves [reaction sounds](../../src/hooks/use-sounds.ts) unchanged. Reloading the page turns music off and resets the volume to 50%.
