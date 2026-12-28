"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { toast } from "../ui/use-toast";

const track = "/assets/sounds/hello-vietnam.mp3";
export const trackTitle = "Hello Vietnam";
const defaultVolume = 50;
export const toggleMusicEvent = "portfolio:toggle-music";

// The phone and desktop share the header's level even when iOS uses a GainNode.
let level = defaultVolume;
const listeners = new Set<() => void>();
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useMusicVolume() {
  const volume = useSyncExternalStore(subscribe, () => level, () => defaultVolume);
  function setVolume(percent: number) {
    level = percent;
    listeners.forEach(notify => notify());
  }
  return { volume, setVolume };
}

export default function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);
  const mixer = useRef<{ context: AudioContext; level: AudioParam } | null>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { volume, setVolume } = useMusicVolume();
  const action = playing ? "Music volume" : `Play ${trackTitle}`;
  const Speaker = playing && volume > 0 ? Volume2 : VolumeX;
  const onToggle = useEffectEvent(() => { void togglePlayback(); });

  useEffect(() => {
    const player = audio.current!;
    player.volume = defaultVolume / 100;
    const toggle = () => onToggle();
    window.addEventListener(toggleMusicEvent, toggle);
    return () => {
      window.removeEventListener(toggleMusicEvent, toggle);
      player.pause();
      void mixer.current?.context.close();
    };
  }, []);

  function applyVolume(percent: number) {
    if (mixer.current) mixer.current.level.value = percent / 100;
    else if (audio.current?.src) audio.current.volume = percent / 100;
  }

  useEffect(() => applyVolume(volume), [volume]);

  async function togglePlayback() {
    const player = audio.current!;
    if (!player.paused && !player.error) {
      player.pause();
      return;
    }

    try {
      // Some mobile browsers reserve media element volume for the hardware buttons.
      if (!player.src && player.volume !== defaultVolume / 100) {
        const context = new AudioContext();
        const gain = context.createGain();
        context.createMediaElementSource(player).connect(gain).connect(context.destination);
        mixer.current = { context, level: gain.gain };
      }
      if (!player.src || player.error) player.src = track;
      applyVolume(volume);
      await Promise.all([mixer.current?.context.resume(), player.play()]);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      player.pause();
      setPlaying(false);
      toast({ title: `Could not play ${trackTitle}. Please try again.`, variant: "destructive" });
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={next => {
        setOpen(next);
        if (next && !playing) void togglePlayback();
      }}
    >
      <audio
        id="background-music"
        ref={audio}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-accent data-[state=open]:bg-accent"
          title={action}
          aria-label={action}
        >
          <Speaker size={22} aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={trackTitle}
        className="z-[1001] w-60 space-y-1 rounded-xl px-4 py-3 font-sans text-sm"
        collisionPadding={12}
        sideOffset={8}
      >
        <div className="flex items-center justify-between">
          <span className="font-semibold">{trackTitle}</span>
          <Button variant="secondary" size="sm" onClick={togglePlayback}>
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            aria-label="Music volume"
            aria-valuetext={`${volume}%`}
            min="0"
            max="100"
            value={volume}
            onChange={event => setVolume(event.target.valueAsNumber)}
            className="h-10 min-w-0 flex-1 cursor-pointer accent-foreground"
          />
          <span className="w-10 text-right tabular-nums">{volume}%</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}
