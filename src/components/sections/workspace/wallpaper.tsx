import { Check, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { availableSeasons } from "@/components/seasonal/config";
import { selectSeason, useSeasonChoice } from "@/components/seasonal/use-seasonal-theme";
import styles from "./wallpaper.module.css";

const wallpapers = ["wave", "dusk", "ocean", "forest", "bay"] as const;
export type Wallpaper = (typeof wallpapers)[number];
export type WallpaperProps = {
  wallpaper: Wallpaper;
  setWallpaper: (value: Wallpaper) => void;
};

export function WallpaperPicker({ wallpaper, setWallpaper }: WallpaperProps) {
  return (
    <fieldset className={styles.picker}>
      <legend>Shared wallpaper</legend>
      {wallpapers.map(name => (
        <button key={name} type="button" aria-pressed={name === wallpaper} onClick={() => setWallpaper(name)}>
          <span data-swatch={name}>{name === wallpaper && <Check size={18} aria-hidden />}</span>
          {name[0].toUpperCase() + name.slice(1)}
        </button>
      ))}
    </fieldset>
  );
}

export function DeviceAppearance(props: WallpaperProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const season = useSeasonChoice();
  return (
    <div className={styles.appearance}>
      <WallpaperPicker {...props} />
      <div className={styles.mode}>
        <span>Appearance</span>
        {(["light", "dark"] as const).map(mode => (
          <Button key={mode} variant={resolvedTheme === mode ? "default" : "outline"}
            size="sm" className="gap-1 px-2" onClick={() => setTheme(mode)} aria-pressed={resolvedTheme === mode}>
            {mode === "light" ? <><Sun size={16} /> Light</> : <><Moon size={16} /> Dark</>}
          </Button>
        ))}
      </div>
      <label className={styles.season}>
        Seasonal theme
        <select aria-label="Seasonal theme" value={season} onChange={e => selectSeason(e.target.value)}>
          <option value="auto">Auto</option>
          <option value="default">Default</option>
          {availableSeasons.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
    </div>
  );
}

export function Wallpaper({ wallpaper }: { wallpaper: Wallpaper }) {
  if (wallpaper === "wave" || wallpaper === "bay") {
    return <div className={styles.image} data-wallpaper={wallpaper} aria-hidden="true" />;
  }
  return (
    <div className={styles.wallpaper} data-wallpaper={wallpaper} aria-hidden="true">
      <div className={styles.sun} />
      <svg viewBox="0 0 1200 580" preserveAspectRatio="none">
        <defs>
          <path id="minhos-pine" d="M0 0L-9 32L-4 30L-15 56L-9 53L-20 80L-3 76V92H3V76L20 80L10 53L15 56L5 30L9 32Z" />
          <linearGradient id="minhos-water" x2="0" y2="1">
            <stop stopColor="var(--shore)" />
            <stop offset=".52" stopColor="var(--ridge)" />
            <stop offset="1" stopColor="var(--near)" />
          </linearGradient>
        </defs>
        <path fill="var(--far)" d="M0 0l60 22 68 55 35-9 96 52 74 9 58 37 39 2 95 49 69 8 88-27 46-3 56-33 108-14 86-46 57-4 65-46 100-30V340H0Z" />
        <path fill="var(--ridge)" d="M0 61l127 82 40-5 98 54 34-5 111 55 93-4 78 31 90-28 36-25 41-2 84-53 36 8 46-28 38-1 125-64 91-5 32 16V340H0Z" />
        <path fill="var(--near)" d="M0 131l84 15 48 43 39 2 48 38 95 24 96 1 86 36 64-3 115-7 95-45 64-11 86-19 56-38 58 6 65-41L1200 111V340H0Z" />
        <path fill="url(#minhos-water)" d="M0 299H1200V580H0Z" />
        {Array.from({ length: 39 }, (_, i) => (
          <path key={i} stroke="var(--light)" strokeWidth={i % 3 + 1}
            opacity={.55 - i / 80}
            d={`M${565 + (i * 47) % 52 - i * 1.7} ${301 + i * 4}h${(i * 71) % 46 + i * 2}`} />
        ))}
        <path fill="var(--bank)" d="M0 236L171 265L226 307L371 344L478 359L325 367L445 402L512 412L428 427L611 470L811 402L768 391L955 364L801 356L843 341L1200 240V580H0Z" />
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(${side > 0 ? 0 : 1200},0) scale(${side},1)`} fill="var(--bank)">
            {Array.from({ length: 45 }, (_, i) => (
              <use key={i} href="#minhos-pine" transform={`translate(${i * 9},${245 + i * 2.7}) scale(${.24 + (i * 37 % 8) * .022}) translate(0,-90)`} />
            ))}
            <path fill="var(--front)" d="M0 287L260 373L525 468L650 490V580H0Z" />
            {Array.from({ length: 28 }, (_, i) => (
              <use key={i} fill="var(--front)" href="#minhos-pine" transform={`translate(${i * 17},${335 + i * 5.6}) scale(${(1.45 - i / 25) * (1 + (i * 71 % 5) / 5)}) translate(0,-90)`} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
