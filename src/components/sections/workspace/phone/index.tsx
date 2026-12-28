"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight, AudioLines, BatteryFull, Bell, ChevronLeft, ContactRound, Disc3, Globe2,
  Images, Lock, Moon, Music, Pause, Phone as Handset, Play, ScanFace, Settings,
  Signal, Sun, Volume2, Wifi, X,
} from "lucide-react";
import { toggleMusicEvent, trackTitle } from "@/components/header/background-music";
import { availableSeasons } from "@/components/seasonal/config";
import { selectSeason, useSeasonalTheme, useSeasonChoice } from "@/components/seasonal/use-seasonal-theme";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { portraitPath } from "@/data/assets";
import { config } from "@/data/config";
import { PRIMARY_CONTACTS, SOCIAL_ROW1, SOCIAL_ROW2 } from "@/data/contact";
import { useTrack } from "../minhos/use-track";
import styles from "./phone.module.css";
import { clock, date, useMinute } from "../use-minute";
const album = [{ id: "default", name: "Default" } as const, ...availableSeasons];
type PortraitId = (typeof album)[number]["id"];

const dock = [
  { name: "Contacts", icon: Handset, color: "#04bf42" },
  { name: "Social", icon: Globe2, color: "#0375f7" },
  { name: "Photos", icon: Images, color: "#ffffff" },
  { name: "Lock", icon: Lock, color: "#393b48" },
] as const;
type Screen = "Home" | "Face ID" | "Settings" | (typeof dock)[number]["name"];

function Portrait({ id, size }: { id: PortraitId; size: number }) {
  return (
    <Image
      src={portraitPath(id)} alt="" width={size} height={size} unoptimized
      onError={event => {
        if (!event.currentTarget.src.endsWith(portraitPath("default"))) event.currentTarget.src = portraitPath("default");
      }}
    />
  );
}

function Photos({ active }: { active: PortraitId }) {
  const [selected, setSelected] = useState(active);
  return (
    <div className={styles.photos}>
      <figure>
        <Portrait id={selected} size={290} />
        <figcaption aria-live="polite">{album.find(item => item.id === selected)?.name}</figcaption>
      </figure>
      <div>
        {album.map(({ id, name }) => (
          <button key={id} aria-label={name} aria-pressed={selected === id} onClick={() => setSelected(id)}>
            <Portrait id={id} size={80} />
          </button>
        ))}
      </div>
    </div>
  );
}

function Player() {
  const { playing, position, duration, volume, seek, toggle, setVolume, error } = useTrack();
  return (
    <div className={styles.player}>
      <Disc3 size={38} data-playing={playing} aria-hidden />
      <div>
        <strong>{trackTitle}</strong>
        <span>{error ? "Playback unavailable" : playing ? "Now playing" : "Portfolio music"}</span>
      </div>
      <Button variant="ghost" size="icon" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"}>
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </Button>
      {duration > 0 && (
        <input type="range" aria-label="Track position" max={duration} value={position} step="0.1"
          onChange={event => seek(event.target.valueAsNumber)} />
      )}
      <label>
        <Volume2 size={17} aria-hidden />
        <input type="range" aria-label="Music volume" value={volume} aria-valuetext={volume + "%"}
          onChange={event => setVolume(event.target.valueAsNumber)} />
        <span>{volume}%</span>
      </label>
    </div>
  );
}

function Appearance() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className={styles.appearance} role="group" aria-label="Site appearance">
      <button aria-pressed={resolvedTheme === "light"} onClick={() => setTheme("light")}><Sun size={17} />Light</button>
      <button aria-pressed={resolvedTheme === "dark"} onClick={() => setTheme("dark")}><Moon size={17} />Dark</button>
    </div>
  );
}

function Notification({ active, playing, onOpen }: { active: PortraitId; playing: boolean; onOpen: () => void }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className={styles.notification}>
      <button onClick={onOpen}>
        {playing ? <Music size={32} /> : <Portrait id={active} size={40} />}
        <span>
          <b>{playing ? "Now playing" : "Photos"}</b>
          {playing ? trackTitle : album.find(item => item.id === active)?.name + " portrait"}
        </span>
      </button>
      <Button size="icon" variant="ghost" aria-label="Dismiss notification" onClick={() => setDismissed(true)}>
        <X size={17} />
      </Button>
    </div>
  );
}

export default function Phone({ onExit, playing }: { onExit: () => void; playing: boolean }) {
  const [screen, setScreen] = useState<Screen>("Lock");
  const [controls, setControls] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const now = useMinute();
  const { active } = useSeasonalTheme();
  const choice = useSeasonChoice();
  const swipeStart = useRef(0);
  const panel = useRef<HTMLDivElement>(null);

  function unlock() {
    setScreen(reduced ? "Home" : "Face ID");
  }

  useEffect(() => {
    if (screen === "Face ID") {
      const timer = window.setTimeout(() => setScreen("Home"), 550);
      return () => clearTimeout(timer);
    }
    if (!controls) panel.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [screen, controls]);

  const profile = (
    <div className={styles.profile}>
      <Portrait id={active} size={64} />
      <div>
        <strong>{config.fullName}</strong>
        <span>{config.role}</span>
      </div>
      {screen === "Home" && (
        <Button variant="ghost" size="icon" aria-label="Settings" onClick={() => setScreen("Settings")}>
          <Settings size={22} />
        </Button>
      )}
    </div>
  );
  return (
    <div className={styles.phone} data-lenis-prevent>
      <div className={styles.status}>
        {screen === "Lock" ? "iPhone" : clock.format(now)}
        {playing ? (
          <button className={styles.island} aria-label={`Pause ${trackTitle}`}
            onClick={() => window.dispatchEvent(new Event(toggleMusicEvent))}>
            <Music size={16} /><AudioLines size={18} />
          </button>
        ) : <div className={styles.island} />}
        <button className={styles.signals} aria-label="Control Center" aria-expanded={controls}
          onPointerDown={event => {
            swipeStart.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={event => {
            if (event.clientY - swipeStart.current > 30) setControls(true);
          }}
          onClick={event => {
            if (!event.detail || event.clientY - swipeStart.current <= 30) setControls(!controls);
          }}>
          <Signal size={15} /><Wifi size={15} /><BatteryFull size={20} />
        </button>
      </div>
      {controls && (
        <div className={styles.controls}>
          <div className={styles.controlBar}>
            <h3>Control Center</h3>
            <Button variant="ghost" size="sm" onClick={() => setControls(false)}>Done</Button>
          </div>
          <Player />
          <Appearance />
          <div className={styles.actions}>
            <button onClick={() => { setControls(false); setScreen("Settings"); }}><Settings />Settings</button>
            <button onClick={() => { setControls(false); setScreen("Lock"); }}><Lock />Lock</button>
          </div>
        </div>
      )}
      <div key={screen} className={styles.panel} ref={panel} hidden={controls}>
        {screen === "Face ID" ? (
          <div role="status" className={styles.scan}>
            <ScanFace size={58} />
            <strong>Face ID</strong>
            <span>Simulation only · No camera</span>
          </div>
        ) : screen === "Lock" ? (
          <>
            <button
              className={styles.lock}
              aria-label="Unlock iPhone"
              onClick={unlock}
              onPointerDown={event => {
                swipeStart.current = event.clientY;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerUp={event => {
                if (swipeStart.current - event.clientY > 36) unlock();
              }}
            >
              <Lock size={20} fill="currentColor" aria-hidden />
              <span>{date.format(now)}</span>
              <time>{clock.format(now)}</time>
              <small>Swipe up or tap to open</small>
            </button>
            {notifications && (
              <Notification key={playing ? "music" : active} active={active} playing={playing}
                onOpen={() => playing ? setControls(true) : setScreen("Photos")} />
            )}
            <div className={styles.shortcuts}>
              <button aria-label="Open Contacts" onClick={() => setScreen("Contacts")}><ContactRound /></button>
              <button aria-label="Open Photos" onClick={() => setScreen("Photos")}><Images /></button>
            </div>
          </>
        ) : screen === "Home" ? (
          <div className={styles.home}>
            {profile}
            <Player />
            <div className={styles.dock}>
              {dock.map(({ name, icon: Icon, color }) => (
                <button key={name} onClick={() => setScreen(name)}>
                  <span style={{ backgroundColor: color }}>
                    {name === "Photos" ? (
                      <svg viewBox="0 0 48 48" aria-hidden="true">
                        {["#ff9820", "#ffcd08", "#82cb45", "#37bfad", "#388bf6", "#9351c5", "#fc4795", "#fc4846"].map((fill, i) =>
                          <ellipse key={fill} cx="24" cy="13" rx="6" ry="11" fill={fill} opacity=".82" transform={`rotate(${i * 45} 24 24)`} />)}
                      </svg>
                    ) : <Icon fill={name === "Social" ? "none" : "currentColor"} aria-hidden />}
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.app}>
            <div className={styles.bar}>
              <Button variant="ghost" size="icon" aria-label="Back to home" onClick={() => setScreen("Home")}>
                <ChevronLeft aria-hidden />
              </Button>
              <h3>{screen}</h3>
            </div>
            {screen === "Photos" ? <Photos active={active} /> : screen === "Settings" ? (
              <div className={styles.settings}>
                <h4>Site appearance</h4>
                <Appearance />
                <label>
                  Seasonal theme
                  <select value={choice} onChange={event => selectSeason(event.target.value)}>
                    <option value="auto">Auto</option>
                    {album.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </label>
                <button role="switch" aria-checked={notifications} onClick={() => setNotifications(!notifications)}>
                  <Bell size={18} /> Lock screen notifications
                </button>
              </div>
            ) : (
              <div className={styles.links}>
                {profile}
                {(screen === "Social" ? [...SOCIAL_ROW1, ...SOCIAL_ROW2] : PRIMARY_CONTACTS).map(link => (
                  <a key={link.id} href={link.href} target={screen === "Social" ? "_blank" : undefined} rel="noreferrer">
                    <span className={link.background}>
                      <Image src={link.icon} alt="" width={18} height={18} unoptimized />
                    </span>
                    {link.label} <ArrowUpRight size={16} aria-hidden />
                  </a>
                ))}
                {screen === "Contacts" && <a href="#contact" onClick={onExit}>Go to Contact <ArrowUpRight size={16} aria-hidden /></a>}
              </div>
            )}
          </div>
        )}
      </div>
      {controls || screen === "Home" || screen === "Lock" || screen === "Face ID" ? <div className={styles.indicator} /> : (
        <button className={styles.indicator} aria-label="Home" onClick={() => setScreen("Home")} />
      )}
    </div>
  );
}
