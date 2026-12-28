"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowUpRight, Check, ChevronLeft, ChevronRight, CodeXml, FileText, Folder,
  FolderOpen, Globe, Mail, Moon, Music, Pause, Play, RotateCcw, Settings,
  SquareTerminal, Sun, Volume2, VolumeX, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackTitle } from "@/components/header/background-music";
import { availableSeasons } from "@/components/seasonal/config";
import { selectSeason, useSeasonChoice } from "@/components/seasonal/use-seasonal-theme";
import { cvAssets } from "@/data/assets";
import { config } from "@/data/config";
import { contact } from "@/data/contact";
import { PROJECTS } from "@/data/projects";
import { SKILL_GROUPS } from "@/data/skills";
import ContactForm from "../../collaborate/contact-form";
import ResumeToolbar from "../../resume/resume-toolbar";
import { useTrack } from "./use-track";
import styles from "./apps.module.css";

const PdfViewer = dynamic(() => import("../../resume/resume-pdf-viewer"), { ssr: false });

export const apps = [
  { id: "files", name: "Files", icon: FolderOpen, color: "#259eff" },
  { id: "terminal", name: "Terminal", icon: SquareTerminal, color: "#191b20" },
  { id: "code", name: "Code", icon: CodeXml, color: "#1375da" },
  { id: "browser", name: "Browser", icon: Globe, color: "#ffffff" },
  { id: "music", name: "Music", icon: Music, color: "#fa2147" },
  { id: "resume", name: "Resume", icon: FileText, color: "#de5241" },
  { id: "mail", name: "Mail", icon: Mail, color: "#189dfe" },
  { id: "settings", name: "Settings", icon: Settings, color: "#67778c" },
] as const satisfies readonly { id: string; name: string; icon: LucideIcon; color: string }[];

export type AppId = (typeof apps)[number]["id"];
const wallpapers = ["wave", "dusk", "ocean", "forest"] as const;
export type Wallpaper = (typeof wallpapers)[number];
type Props = {
  id: AppId;
  onExit: () => void;
  openApp: (id: AppId) => void;
  wallpaper: Wallpaper;
  setWallpaper: (value: Wallpaper) => void;
};

const skills = SKILL_GROUPS.flatMap(group => group.items);

function Files({ openApp, onExit }: Pick<Props, "openApp" | "onExit">) {
  const [folder, setFolder] = useState<"Projects" | "Skills">("Projects");
  return (
    <div className={styles.files}>
      <nav aria-label="Folders">
        {(["Projects", "Skills"] as const).map(name => (
          <button key={name} aria-pressed={name === folder} onClick={() => setFolder(name)}>
            <Folder size={17} className="fill-amber-300 text-amber-500" />{name}
          </button>
        ))}
        <button onClick={() => openApp("resume")}><FileText size={17} className="text-red-500" />Resume</button>
      </nav>
      <div className="min-w-0 overflow-auto p-3" key={folder}>
        <a className="mb-3 flex items-center gap-2 text-xs text-muted-foreground hover:underline"
          href={"#" + folder.toLowerCase()} onClick={onExit}>
          Portfolio / {folder} <ArrowUpRight size={13} />
        </a>
        {folder === "Projects" ? PROJECTS.map(project => (
          <a key={project.id} className={styles.file} href={project.url} target="_blank" rel="noreferrer">
            <Image src={`/assets/projects/${project.imageFile}?v=2`} alt="" width={60} height={40} />
            <span className="min-w-0"><strong>{project.name}</strong>
              <span className="block truncate text-xs text-muted-foreground">{project.shortDescription}</span>
            </span>
            <ArrowUpRight size={15} className="ml-auto shrink-0" />
          </a>
        )) : skills.map(item => (
          <div key={item.label} className="border-b px-2 py-3">
            <strong>{item.label}</strong>
            <p className="mt-1 text-muted-foreground">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Browser() {
  const [index, setIndex] = useState(0);
  const project = PROJECTS[index];
  const change = (step: number) => setIndex((index + step + PROJECTS.length) % PROJECTS.length);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b p-1">
        <Button size="icon" variant="ghost" aria-label="Previous project" onClick={() => change(-1)}><ChevronLeft size={16} /></Button>
        <Button size="icon" variant="ghost" aria-label="Next project" onClick={() => change(1)}><ChevronRight size={16} /></Button>
        <select aria-label="Choose project" className="min-w-0 flex-1 rounded-full bg-muted px-3 py-1.5"
          value={index} onChange={e => setIndex(Number(e.target.value))}>
          {PROJECTS.map((item, i) => <option key={item.id} value={i}>{item.name}</option>)}
        </select>
        <span className="mx-2 whitespace-nowrap text-xs tabular-nums">{index + 1} / {PROJECTS.length}</span>
      </div>
      <div className="flex min-h-60 flex-1 flex-col items-center gap-2 p-4 text-center text-white"
        style={{ background: `linear-gradient(130deg, ${project.gradient.join(", ")})` }}>
        <div className="relative min-h-24 w-full flex-1">
          <Image src={`/assets/projects/${project.imageFile}?v=2`} alt={project.name} fill sizes="720px" className="object-contain" />
        </div>
        <p aria-live="polite" className="font-medium drop-shadow-lg">{project.description}</p>
        <Button asChild size="sm" className="gap-1.5 rounded-full bg-white text-slate-950">
          <a href={project.url} target="_blank" rel="noreferrer">View on {project.url.startsWith("https://gitlab.com/") ? "GitLab" : "GitHub"} <ArrowUpRight size={15} /></a>
        </Button>
      </div>
    </div>
  );
}

const commands = new Map([
  ["help", "whoami · skills · projects · clear\nOpen an app by name: " + apps.filter(app => app.id !== "terminal").map(app => app.id).join(", ")],
  ["whoami", config.fullName + " • " + config.role + "\n" + config.site],
  ["projects", PROJECTS.map(p => p.name + " — " + p.shortDescription).join("\n")],
  ["skills", skills.map(item => item.label + " — " + item.value).join("\n")],
]);

function Terminal({ openApp }: Pick<Props, "openApp">) {
  const [log, setLog] = useState<{ line: string; output: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const view = input.current?.form;
    if (view) view.scrollTo(0, view.scrollHeight);
  }, [log]);
  return (
    <form className={styles.terminal} onSubmit={event => {
      event.preventDefault();
      const line = input.current!.value.trim().toLowerCase();
      input.current!.value = "";
      if (!line) return;
      if (line === "clear") return setLog([]);
      const app = apps.find(item => item.id === line);
      if (app) openApp(app.id);
      const output = app ? "Opened " + app.name : commands.get(line) ?? "Unknown command. Try help.";
      setLog(history => [...history.slice(-49), { line, output }]);
    }}>
      <strong>MinhOS / Portfolio terminal</strong>
      <p className="mb-3 text-slate-400">Type <b>help</b> for available commands.</p>
      <div role="log">{log.map(({ line, output }, i) => (
        <div key={i} className="mb-2"><span>~ $ {line}</span><p className="whitespace-pre-wrap">{output}</p></div>
      ))}</div>
      <label className="flex items-center gap-2"><span>minh ~ $</span>
        <input ref={input} aria-label="Terminal command" className="min-w-0 flex-1 bg-transparent outline-none"
          autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} />
      </label>
    </form>
  );
}

const sample = `// Hello from my workspace
export const developer = {
  name: "${config.fullName}",
  role: "${config.role}",
  github: "${config.githubUsername}",
  projects: [
${PROJECTS.map(project => `    "${project.name}",`).join("\n")}
  ],
}`;

function Editor() {
  const [text, setText] = useState(sample);
  const numbers = useRef<HTMLPreElement>(null);
  return (
    <div className={styles.editor}>
      <div className="flex items-center gap-2 border-b border-white/10 px-3 text-xs">
        <b className="text-sky-400">TS</b> profile.ts {text !== sample && "•"}
        <Button variant="ghost" size="sm" disabled={text === sample} className="ml-auto gap-2" onClick={() => setText(sample)}>
          <RotateCcw size={13} /> Reset
        </Button>
      </div>
      <div className="flex min-h-0 flex-1">
        <pre aria-hidden ref={numbers}>{text.split("\n").map((_, i) => i + 1).join("\n")}</pre>
        <textarea aria-label="Edit profile.ts" spellCheck={false} wrap="off" value={text} maxLength={12000}
          onChange={e => setText(e.target.value)} onScroll={e => { numbers.current!.scrollTop = e.currentTarget.scrollTop; }} />
      </div>
      <p className="bg-sky-800 px-3 py-1 text-xs text-white">TypeScript · Changes reset when you close Code.</p>
    </div>
  );
}

function timestamp(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

function MusicPlayer() {
  const { playing, toggle, seek, volume, setVolume, duration, position, error } = useTrack();
  const Action = playing ? Pause : Play;
  const Speaker = volume ? Volume2 : VolumeX;
  return (
    <div className={styles.player}>
      <div className={styles.album} aria-hidden="true" data-playing={playing}>
        <span>VIỆT NAM</span>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[.16em] text-teal-200">{playing ? "Now playing" : "On repeat"}</p>
        <h3 className="mt-1 text-2xl font-bold">{trackTitle}</h3>
        <input aria-label="Track position" type="range" max={duration} step="0.1" value={position}
          disabled={!duration} onChange={e => seek(e.target.valueAsNumber)} />
        <div className="flex justify-between text-xs tabular-nums text-slate-300">
          <span>{timestamp(position)}</span><span>{duration ? timestamp(duration) : "–:––"}</span>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Button size="icon" aria-label={`${playing ? "Pause" : "Play"} ${trackTitle}`} onClick={toggle}
            className="size-12 shrink-0 rounded-full bg-teal-200 text-slate-950"><Action size={20} fill="currentColor" /></Button>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Speaker size={18} className="shrink-0" />
            <input type="range" aria-label="Music volume" value={volume} onChange={e => setVolume(e.target.valueAsNumber)} />
            <span className="w-9 text-xs tabular-nums">{volume}%</span>
          </div>
        </div>
        {error && <p role="alert">Could not play the track. Try again.</p>}
      </div>
    </div>
  );
}

function Reader() {
  const [pages, setPages] = useState<number | null>(0);
  const [scale, setScale] = useState(1);
  return (
    <div className="flex h-full min-h-60 flex-col bg-muted">
      <ResumeToolbar numPages={pages} scale={scale} onZoom={setScale} />
      {pages === null ? <p className="p-4">Preview unavailable. Try downloading the CV instead.</p> :
        <div className="min-h-0 flex-1">
          <PdfViewer file={cvAssets.path} scale={scale} numPages={pages} onLoad={setPages} />
        </div>}
    </div>
  );
}

function Preferences({ wallpaper, setWallpaper }: Pick<Props, "wallpaper" | "setWallpaper">) {
  const { resolvedTheme, setTheme } = useTheme();
  const season = useSeasonChoice();
  return (
    <div className={styles.settings}>
      <strong>Desktop wallpaper</strong>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {wallpapers.map(name =>
          <button key={name} aria-pressed={name === wallpaper} onClick={() => setWallpaper(name)}>
            <span data-swatch={name}>{name === wallpaper && <Check size={22} />}</span>
            {name[0].toUpperCase() + name.slice(1)}
          </button>
        )}
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-2 border-y py-4">
        <strong>Site appearance</strong>
        <div className="flex gap-1">
          {(["light", "dark"] as const).map(mode => (
            <Button key={mode} variant={resolvedTheme === mode ? "default" : "outline"}
              size="sm" className="gap-2" onClick={() => setTheme(mode)} aria-pressed={resolvedTheme === mode}>
              {mode === "light" ? <><Sun size={16} /> Light</> : <><Moon size={16} /> Dark</>}
            </Button>
          ))}
        </div>
      </div>
      <label className="flex flex-wrap items-center justify-between gap-3 font-semibold">
        Seasonal theme
        <select value={season} onChange={e => selectSeason(e.target.value)} className="rounded-lg border bg-background p-2 font-normal">
          <option value="auto">Auto</option>
          <option value="default">Default</option>
          {availableSeasons.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <p className="mt-2 text-xs text-muted-foreground">Reloading the page restores Auto.</p>
    </div>
  );
}

export function AppContent(props: Props) {
  switch (props.id) {
    case "files": return <Files openApp={props.openApp} onExit={props.onExit} />;
    case "terminal": return <Terminal openApp={props.openApp} />;
    case "code": return <Editor />;
    case "browser": return <Browser />;
    case "music": return <MusicPlayer />;
    case "resume": return <Reader />;
    case "mail": return (
      <div className="mx-auto max-w-2xl p-4">
        <p className="mb-3 border-b pb-3 text-muted-foreground">To &nbsp; <strong className="text-foreground">{contact.email}</strong></p>
        <ContactForm idPrefix="minhos-" />
      </div>
    );
    case "settings": return <Preferences wallpaper={props.wallpaper} setWallpaper={props.setWallpaper} />;
  }
}
