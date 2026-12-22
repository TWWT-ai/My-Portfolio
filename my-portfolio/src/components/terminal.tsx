"use client";

/**
 * The mini terminal in the menu panel (components/nav_bar.tsx).
 *
 * Nobody has to know a command: the guide under the prompt lists them in plain
 * words, and clicking one runs it. Typing works too, with Up/Down for earlier
 * commands and a suggestion after a typo.
 *
 * TO ADD A COMMAND: add a case to `run`, then a line to GUIDE (shown as a
 * button) or MORE (listed by `help` only).
 *
 * The nav bar loads this file the first time the menu is opened, so the project
 * list it needs is not part of every page's JavaScript.
 */

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PROJECTS, type Project } from "@/lib/projects";
import { RESUME_PATH } from "@/lib/resume_request";
import { SECTIONS } from "@/lib/sections";

const EMAIL = "temuulenwang@gmail.com";
const GITHUB = "https://github.com/TWWT-ai";
const LINKEDIN = "https://www.linkedin.com/in/temuulen-wang/";

const GUIDE = [
  { command: "whoami", does: "Who I am, in short" },
  { command: "projects", does: "List what I've built" },
  { command: "demo", does: "Show my AI your hand" },
  { command: "spyder", does: "Meet my six-legged robot" },
  { command: "surprise", does: "Open a random project" },
  { command: "resume", does: "Download my resume" },
  { command: "email", does: "Copy my email address" },
  { command: "help", does: "See every command" },
];

const MORE = [
  { command: "open <project>", does: "for example: open musicmate" },
  { command: "go <page>", does: "for example: go experience" },
  { command: "while", does: "Step through a program in the Lab" },
  { command: "github", does: "Link to my GitHub" },
  { command: "linkedin", does: "Link to my LinkedIn" },
  { command: "clear", does: "Empty the screen" },
  { command: "exit", does: "Close this panel" },
];

/** Other words people are likely to try. */
const ALIASES: Record<string, string> = {
  "?": "help",
  about: "go about",
  cls: "clear",
  contact: "go contact",
  cv: "resume",
  experience: "go experience",
  gesture: "demo",
  home: "go home",
  lab: "go lab",
  ls: "projects",
  mail: "email",
  quit: "exit",
  random: "surprise",
  robot: "spyder",
};

const PAGES: Record<string, string> = {
  home: "/",
  ...Object.fromEntries(SECTIONS.map((s) => [s.href.slice(1), s.href])),
};

const KNOWN = [
  ...GUIDE.map((g) => g.command),
  ...MORE.map((m) => m.command.split(" ")[0]),
  ...Object.keys(ALIASES),
];

/** `run` makes the line a button for that command; `href` makes it a link. */
type Line = { text: string; run?: string; href?: string };
type Entry = { id: number; command?: string; lines: Line[] };

const WELCOME: Entry = {
  id: 0,
  lines: [{ text: "Hi! Click a command below, or type one here." }],
};

/** How many single-letter edits turn `a` into `b`. */
function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function closestCommand(word: string) {
  const [best] = KNOWN.map((name) => ({ name, edits: editDistance(word, name) })).sort(
    (a, b) => a.edits - b.edits,
  );
  return best.edits <= Math.min(2, word.length - 1) ? best.name : undefined;
}

function findProjects(query: string) {
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const wanted = plain(query);
  if (wanted.length < 2) return [];
  const exact = PROJECTS.filter((p) => plain(p.slug) === wanted || plain(p.title) === wanted);
  if (exact.length) return exact;
  return PROJECTS.filter((p) => plain(p.slug).includes(wanted) || plain(p.title).includes(wanted));
}

/** A project with a page of its own, other than the one you are on. */
function randomProject(pathname: string) {
  const others = PROJECTS.filter((p) => p.storyHref && p.storyHref !== pathname);
  return others[Math.floor(Math.random() * others.length)].slug;
}

const projectLine = (p: Project): Line => ({ text: p.title, run: `open ${p.slug}` });

export default function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [entries, setEntries] = useState<Entry[]>([WELCOME]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  /** Which earlier command Up/Down is showing; history.length means none. */
  const [recalled, setRecalled] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  // Ready to type as soon as the panel opens. Not on touch screens, where the
  // keyboard would cover the guide.
  useEffect(() => {
    if (open && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Show the newest command at the top of the screen, so a long answer is read
  // from its start.
  useEffect(() => {
    const screen = screenRef.current;
    const latest = screen?.lastElementChild as HTMLElement | null;
    if (screen && latest) screen.scrollTop = latest.offsetTop - 12;
  }, [entries]);

  function visit(href: string) {
    router.push(href);
    onClose();
  }

  function openProject(query: string): Line[] {
    if (!query) return [{ text: "Which one? Pick from the list:" }, ...PROJECTS.map(projectLine)];
    const found = findProjects(query);
    if (!found.length) {
      return [
        { text: `I don't have a project called "${query}".` },
        { text: "See the list", run: "projects" },
      ];
    }
    if (found.length > 1) return [{ text: "Which one?" }, ...found.map(projectLine)];

    const [project] = found;
    if (project.storyHref) {
      visit(project.storyHref);
      return [{ text: `Opening ${project.title}...` }];
    }
    const lines: Line[] = [{ text: project.title }, { text: project.tagline }];
    if (project.liveUrl) lines.push({ text: "Visit it", href: project.liveUrl });
    if (project.repoUrl) lines.push({ text: "See the code", href: project.repoUrl });
    else lines.push({ text: "The code for this one is private." });
    return lines;
  }

  /** Does what the command says and returns what to print. */
  async function run(command: string): Promise<Line[]> {
    const [typed, ...rest] = command.toLowerCase().split(/\s+/);
    const [word, ...args] = [
      ...(Object.hasOwn(ALIASES, typed) ? ALIASES[typed] : typed).split(" "),
      ...rest,
    ];

    switch (word) {
      case "help":
        return [
          ...GUIDE.filter((g) => g.command !== "help").map((g) => ({
            text: `${g.command} - ${g.does}`,
            run: g.command,
          })),
          ...MORE.map((m) => ({ text: `${m.command} - ${m.does}` })),
        ];

      case "whoami":
        return [
          { text: "Temuulen Wang. I study Computer Science at Manchester and build software that sees and moves." },
          { text: "Read more about me", run: "go about" },
        ];

      case "projects":
        return [{ text: "Pick one to open it:" }, ...PROJECTS.map(projectLine)];

      case "open":
        return args[0] === "spyder" ? run("spyder") : openProject(args.join(" "));

      case "go": {
        const page = args[0] ?? "";
        if (Object.hasOwn(PAGES, page)) {
          visit(PAGES[page]);
          return [{ text: `Going to ${page}...` }];
        }
        return [
          { text: page ? `There is no "${page}" page. Try one of these:` : "Where to?" },
          ...Object.keys(PAGES).map((name) => ({ text: name, run: `go ${name}` })),
        ];
      }

      case "demo":
        visit("/lab#gesture");
        return [{ text: "Opening the gesture demo..." }];

      case "while":
        visit("/lab#playground");
        return [{ text: "Opening the While playground..." }];

      case "spyder":
        return [
          { text: "Spyder is a six-legged walking robot I designed. It has 18 servo joints, three in each leg, and walks and turns in simulation." },
          { text: "See it on GitHub", href: `${GITHUB}/Spyder-Project` },
        ];

      case "surprise":
        return openProject(randomProject(pathname));

      case "resume": {
        const link = document.createElement("a");
        link.href = RESUME_PATH;
        link.download = "";
        link.click();
        return [{ text: "Downloading my resume (PDF)..." }];
      }

      case "email": {
        const write: Line = { text: `Write to ${EMAIL}`, href: `mailto:${EMAIL}` };
        try {
          await navigator.clipboard.writeText(EMAIL);
          return [{ text: "Copied to your clipboard." }, write];
        } catch {
          return [{ text: "Your browser blocked copying, so here it is:" }, write];
        }
      }

      case "github":
        return [{ text: "Open my GitHub", href: GITHUB }];

      case "linkedin":
        return [{ text: "Open my LinkedIn", href: LINKEDIN }];

      case "exit":
        onClose();
        return [{ text: "Bye!" }];

      default: {
        const guess = closestCommand(typed);
        return [
          { text: `I don't know "${typed}".` },
          guess
            ? { text: `Did you mean ${guess}?`, run: guess }
            : { text: "See every command", run: "help" },
        ];
      }
    }
  }

  async function submit(raw: string) {
    const command = raw.trim().slice(0, 60);
    setValue("");
    if (!command) return;

    const past = [...history, command];
    setHistory(past);
    setRecalled(past.length);

    if (["clear", "cls"].includes(command.toLowerCase())) {
      setEntries([WELCOME]);
      return;
    }
    const lines = await run(command);
    const id = nextId.current++;
    setEntries((current) => [...current, { id, command, lines }]);
  }

  function recall(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const step = e.key === "ArrowUp" ? -1 : 1;
    const index = Math.max(0, Math.min(history.length, recalled + step));
    setRecalled(index);
    setValue(history[index] ?? "");
  }

  return (
    <section className="term" aria-label="Mini terminal">
      <div className="term-box">
        <div className="term-screen" ref={screenRef} role="log" aria-label="Terminal output" tabIndex={0}>
          {entries.map((entry) => (
            <div key={entry.id} className="term-entry">
              {entry.command && (
                <p className="term-typed">
                  <span aria-hidden="true">$ </span>
                  {entry.command}
                </p>
              )}
              {entry.lines.map((line, i) =>
                line.run ? (
                  <button key={i} type="button" className="term-link" onClick={() => submit(line.run!)}>
                    {line.text}
                  </button>
                ) : line.href ? (
                  <a
                    key={i}
                    className="term-link"
                    href={line.href}
                    {...(line.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {line.text}
                  </a>
                ) : (
                  <p key={i}>{line.text}</p>
                ),
              )}
            </div>
          ))}
        </div>

        <form
          className="term-prompt"
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <span aria-hidden="true">$</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={recall}
            aria-label="Type a command"
            placeholder="type here"
            maxLength={60}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </form>
      </div>

      <ul className="term-guide" aria-label="Command guide">
        {GUIDE.map((g) => (
          <li key={g.command}>
            <button type="button" onClick={() => submit(g.command)}>
              <code>{g.command}</code>
              <span>{g.does}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
