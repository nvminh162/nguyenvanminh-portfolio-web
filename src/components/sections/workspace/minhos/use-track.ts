import { useEffect, useState } from "react";
import { toggleMusicEvent, useMusicVolume } from "@/components/header/background-music";

function player() {
  return document.querySelector<HTMLAudioElement>("#background-music");
}

export function useTrack() {
  const [track, setTrack] = useState({ playing: false, position: 0, duration: 0, error: false });
  const { volume, setVolume } = useMusicVolume();
  useEffect(() => {
    const audio = player();
    if (!audio) return;
    const sync = () => setTrack({
      playing: !audio.paused && !audio.error,
      position: audio.currentTime,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      error: Boolean(audio.error),
    });
    sync();
    const events = ["play", "pause", "timeupdate", "durationchange", "error"];
    events.forEach(event => audio.addEventListener(event, sync));
    return () => events.forEach(event => audio.removeEventListener(event, sync));
  }, []);
  return {
    ...track, volume, setVolume,
    toggle: () => window.dispatchEvent(new Event(toggleMusicEvent)),
    seek(seconds: number) {
      const audio = player();
      if (audio && track.duration) audio.currentTime = seconds;
    },
  };
}
