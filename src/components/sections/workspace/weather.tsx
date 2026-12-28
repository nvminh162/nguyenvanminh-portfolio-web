"use client";

import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./weather.module.css";

const icons = { Clear: Sun, "Partly cloudy": CloudSun, Cloudy: Cloud, Fog: CloudFog, Rain: CloudRain, Thunderstorm: CloudLightning };
export type Condition = keyof typeof icons;
type Weather = { temperature: number; condition: Condition };

// Group Open-Meteo's WMO codes by the sky we can draw outside the room.
function describe(code: number): Condition | undefined {
  if (code === 0 || code === 1) return "Clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Cloudy";
  if (code === 45 || code === 48) return "Fog";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
}

export function useWeather(enabled: boolean) {
  const [weather, setWeather] = useState<Weather>();
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      let next: Weather | undefined;
      try {
        const response = await fetch("/api/weather", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(7500)]),
        });
        if (response.status === 200) {
          const { temperature, code } = await response.json();
          const condition = describe(code);
          if (condition && Number.isFinite(temperature)) next = { temperature: Math.round(temperature), condition };
        }
      } catch {
        // Offline, timed out or interrupted by leaving the room.
      }
      if (!controller.signal.aborted) setWeather(next);
    }
    refresh();
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    document.addEventListener("visibilitychange", refresh, { signal: controller.signal });
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [enabled]);
  return weather;
}

export function WeatherLabel({ weather, compact = false }: { weather?: Weather; compact?: boolean }) {
  if (!weather) return compact ? null : <div className={styles.label} aria-hidden />;
  const Icon = icons[weather.condition];
  return (
    <div className={compact ? styles.compact : styles.label}>
      <span>
        <Icon size={16} aria-hidden />
        {compact ? "HCMC" : "Ho Chi Minh City"} · {weather.temperature}°C · {weather.condition}
      </span>
      <small>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer"
          title="Rounded temperature and simplified conditions from Open-Meteo">Open-Meteo</a>
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
      </small>
    </div>
  );
}
