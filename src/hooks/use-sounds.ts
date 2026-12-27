import { useCallback, useEffect, useRef } from "react";

export function useSounds() {
  const context = useRef<AudioContext | null>(null);
  const boom = useRef<Promise<AudioBuffer | null> | null>(null);
  const charge = useRef<{ oscillator: OscillatorNode; gain: GainNode } | null>(null);

  useEffect(() => () => {
    void context.current?.close();
    context.current = null;
    boom.current = null;
    charge.current = null;
  }, []);

  const startChargeTone = useCallback(() => {
    if (charge.current || !window.AudioContext) return;
    try {
      const ctx = context.current ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      // Decode once, on the first gesture. The visual reaction also works offline.
      boom.current ??= fetch("/assets/sounds/vine-boom.mp3")
        .then(async response => response.ok ? ctx.decodeAudioData(await response.arrayBuffer()) : null)
        .catch(() => null);

      const oscillator = ctx.createOscillator();
      oscillator.frequency.value = 200;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      charge.current = { oscillator, gain };
    } catch (error) {
      console.error("Could not start reaction audio", error);
    }
  }, []);

  const updateChargeTone = useCallback((intensity: number) => {
    if (!charge.current) return;
    const { oscillator, gain } = charge.current;
    oscillator.frequency.value = 200 + intensity * 600;
    gain.gain.value = intensity * 0.06;
  }, []);

  const stopChargeTone = useCallback(() => {
    charge.current?.oscillator.stop();
    charge.current = null;
  }, []);

  const playConfettiSound = useCallback(async (intensity: number) => {
    const ctx = context.current;
    const buffer = await boom.current;
    if (!ctx || !buffer || ctx !== context.current || document.hidden) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 1.2 - intensity * 0.4;
    source.detune.value = Math.random() * 100 - 50;
    const gain = ctx.createGain();
    gain.gain.value = 0.15 + intensity * 0.5;
    source.connect(gain).connect(ctx.destination);
    source.start();
  }, []);

  return { playConfettiSound, startChargeTone, updateChargeTone, stopChargeTone };
}
