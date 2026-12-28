import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { config } from "@/data/config";
import { PROJECTS } from "@/data/projects";
import { SKILL_GROUPS } from "@/data/skills";
import styles from "./developer-tools.module.css";

export const skills = SKILL_GROUPS.flatMap(group => group.items);

const commands = new Map([
  ["whoami", config.fullName + " • " + config.role + "\n" + config.site],
  ["projects", PROJECTS.map(p => p.name + " — " + p.shortDescription).join("\n")],
  ["skills", skills.map(item => item.label + " — " + item.value).join("\n")],
]);

type TerminalProps = {
  title: string;
  help: string;
  run: (line: string) => string | undefined;
  shortcuts?: string[];
};

export function Terminal({ title, help, run, shortcuts }: TerminalProps) {
  const [log, setLog] = useState<{ line: string; output: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const view = input.current?.form;
    if (view) view.scrollTo(0, view.scrollHeight);
  }, [log]);
  function submit(line: string) {
    if (!line) return;
    if (line === "clear") return setLog([]);
    const output = line === "help" ? "whoami · skills · projects · clear\n" + help
      : commands.get(line) ?? run(line) ?? "Unknown command. Try help.";
    setLog(history => [...history.slice(-49), { line, output }]);
  }

  return (
    <form className={styles.terminal} onSubmit={event => {
      event.preventDefault();
      submit(input.current!.value.trim().toLowerCase());
      input.current!.value = "";
    }}>
      <strong>{title}</strong>
      <p className="mb-3 text-slate-400">Type <b>help</b> for available commands.</p>
      {shortcuts && (
        <div className={styles.shortcuts}>
          {shortcuts.map(line => <button key={line} type="button" onClick={() => submit(line)}>{line}</button>)}
        </div>
      )}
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

export const sample = `// Hello from my workspace
export const developer = {
  name: "${config.fullName}",
  role: "${config.role}",
  github: "${config.githubUsername}",
  projects: [
${PROJECTS.map(project => `    "${project.name}",`).join("\n")}
  ],
}`;

export function Editor({ text, setText }: { text: string; setText: (value: string) => void }) {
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
      <p className="bg-sky-800 px-3 py-1 text-xs text-white">TypeScript · Resets on close</p>
    </div>
  );
}
