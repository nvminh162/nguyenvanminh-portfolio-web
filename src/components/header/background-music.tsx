"use client";

import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { toast } from "../ui/use-toast";

const track = "/assets/sounds/hello-vietnam.mp3";
const defaultVolume = 50;

export default function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);
  const mixer = useRef<{ context: AudioContext; level: AudioParam } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(defaultVolume);
  const action = playing ? "Pause Hello Vietnam" : "Play Hello Vietnam";
  const Speaker = playing && volume > 0 ? Volume2 : VolumeX;

  useEffect(() => {
    const player = audio.current!;
    player.volume = defaultVolume / 100;
    return () => {
      player.pause();
      void mixer.current?.context.close();
    };
  }, []);

  function applyVolume(percent: number) {
    if (mixer.current) mixer.current.level.value = percent / 100;
    else if (audio.current?.src) audio.current.volume = percent / 100;
  }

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
      toast({ title: "Could not play Hello Vietnam. Please try again.", variant: "destructive" });
    }
  }

  return (
    <div className="mr-1 flex items-center md:mr-4">
      <audio
        ref={audio}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      <Button
        variant="ghost"
        size="icon"
        className="size-9 hover:bg-accent"
        title={action}
        aria-label={action}
        onClick={togglePlayback}
      >
        <Speaker size={22} aria-hidden="true" />
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-6 hover:bg-accent"
            aria-label="Music volume"
            title="Music volume"
          >
            <ChevronDown size={15} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          aria-label="Hello Vietnam"
          className="z-[1001] w-60 space-y-2 rounded-xl font-sans text-sm"
          collisionPadding={12}
          sideOffset={10}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold">Hello Vietnam</span>
            <span className="tabular-nums text-muted-foreground">{volume}%</span>
          </div>
          <div className="flex items-center gap-3">
            {volume ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <input
              type="range"
              aria-label="Music volume"
              aria-valuetext={`${volume}%`}
              min="0"
              max="100"
              value={volume}
              onChange={event => {
                setVolume(event.target.valueAsNumber);
                applyVolume(event.target.valueAsNumber);
              }}
              className="h-7 min-w-0 flex-1 cursor-pointer accent-foreground"
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
