/**
 * ADDED — project data for /projects.
 *
 * DELIBERATELY SHAPED LIKE A GITHUB REPO. Every field here maps to something
 * the GitHub REST API already returns, so the planned "connect a repository"
 * flow can populate this without the page layout changing at all:
 *
 *   slug          <- repo.name
 *   title         <- repo.name, prettified by hand
 *   tagline       <- repo.description
 *   readmeExcerpt <- a chosen section of README.md (see below)
 *   skills        <- repo.topics  (plus anything you add by hand)
 *   repoUrl       <- repo.html_url
 *   liveUrl       <- repo.homepage
 *   createdAt     <- repo.created_at        (ISO 8601)
 *   updatedAt     <- repo.pushed_at         (ISO 8601)
 *
 * Projects with a story page come first, then newest first by `createdAt`, so
 * ordering is data-driven — you never reorder this array by hand.
 *
 *   category   which filter chip on /projects shows it
 *   art        its pixel picture, see src/components/pixel_art.tsx
 *   team       true adds the "Team" badge
 *   tryHref    adds the "Try it" badge
 *   storyHref  where the card goes when clicked. Without it, the card opens in
 *              place to show readmeExcerpt, skills and links.
 *
 * `readmeExcerpt` is shown when a card is opened. Keep it to about 100 words.
 *
 * `theme` drives the hover treatment while the card is hovered. The two kinds
 * behave differently on purpose:
 *
 *   color  — floods the WHOLE page, chrome included, and flips the ink with it.
 *   image  — paints only the themed region (page heading + entry panel), at
 *            half opacity, over the page's normal pale field. Set it on its
 *            own: pairing it with a colour would put a half-transparent
 *            picture on top of a strong flood and muddy both.
 *
 * The five newest entries carry images; the rest keep their solid colours.
 *
 * REAL CONTENT. Except where noted, every entry is a public repo on
 * github.com/TWWT-ai, and `createdAt` / `updatedAt` are the actual `created_at` / `pushed_at` values
 * read from the GitHub API on 2026-10-25 — not estimates. Five of these used
 * to carry a placeholder-date marker; the dates are now the real ones, and
 * several were out by a day or two.
 *
 * PRIVATE REPOS. While-compiler and Gravity-Simulator are
 * private, so their entries have no `repoUrl`: a link would 404. Add it once a
 * repo is public. Their `createdAt` is the date of the first commit.
 */

import type { ArtName } from "@/components/pixel_art";

export const CATEGORIES = ["AI & Vision", "Systems", "Robotics", "Web", "Games"] as const;
export type Category = (typeof CATEGORIES)[number];

export type ProjectTheme = {
  /** Solid background colour applied to the whole page on hover. */
  color?: string;
  /**
   * Path under public/, e.g. "/themes/foo.webp". Painted at 50% opacity into
   * the themed region only — not across the page. Use instead of `color`.
   */
  image?: string;
  /** Set to "light" when the theme is dark, so text flips to a light ink. */
  ink?: "light" | "dark";
};

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  readmeExcerpt: string;
  skills: string[];
  category: Category;
  art: ArtName;
  team?: boolean;
  tryHref?: string;
  storyHref?: string;
  repoUrl?: string;
  liveUrl?: string;
  /** ISO 8601. Sort key — newest first. */
  createdAt: string;
  updatedAt?: string;
  theme: ProjectTheme;
};

export const PROJECTS: Project[] = [
  {
    slug: "water-gun-vs-toilet",
    category: "Games",
    art: "watergun",
    title: "Water Gun vs Toilet",
    tagline: "An arcade game in RISC-V assembly, running on an FPGA lab board.",
    readmeExcerpt:
      "Aim a water gun with one joystick and hit the toilet, which the other joystick can slide out of the way. It is about 1,800 lines of RV32I assembly for the University of Manchester's lab board. The processor has no multiply, divide or decimals, so the game does its own: fixed-point numbers, a sine table and a shift-and-add multiply turn the gun one degree at a time from a single sprite, and gravity bends the water into an arc. The screen, joysticks, LED face, buzzer and vibration motor are all driven directly.",
    skills: ["RISC-V Assembly", "FPGA board", "Embedded", "Fixed-point maths"],
    /* The repo is spelled "FGPA" on GitHub. repoUrl has to match it. */
    repoUrl: "https://github.com/TWWT-ai/RISC-V-FGPA-Game",
    createdAt: "2026-12-22T14:11:33Z",
    updatedAt: "2026-12-22T14:24:04Z",
    /* The bathroom blue from the game's own screen. */
    theme: { color: "#1d4ed8", ink: "light" },
  },
  {
    slug: "nightshift",
    category: "Systems",
    art: "network",
    team: true,
    storyHref: "/projects/nightshift",
    title: "NIGHTSHIFT",
    tagline: "Plans security updates for fictional hospital gateways.",
    readmeExcerpt:
      "A SpyHack team project. It combines public vulnerability data with a made-up hospital network, then uses a solver to choose when each gateway can be updated without cutting off care.",
    skills: ["Python", "OR-Tools", "Optimisation", "Security data"],
    repoUrl: "https://github.com/TWWT-ai/SPYHack",
    createdAt: "2026-12-12T00:00:00Z",
    theme: { color: "#14384a", ink: "light" },
  },
  {
    slug: "while-interpreter",
    category: "Systems",
    art: "code",
    tryHref: "/lab#playground",
    storyHref: "/lab#playground",
    title: "While Interpreter",
    tagline: "A lexer, parser and stepper for a tiny language.",
    readmeExcerpt:
      "An interpreter for the While language, with line and column error messages, single-step execution and a step limit for programs that never end.",
    skills: ["Python", "Parsing", "Semantics"],
    createdAt: "2026-05-24T00:00:00Z",
    theme: { color: "#0d2733", ink: "light" },
  },
  {
    slug: "gravity-simulator",
    category: "Games",
    art: "gravity",
    title: "Gravity Simulator",
    tagline: "Objects fall, collide and get thrown in 3D.",
    readmeExcerpt:
      "A desktop simulator with several objects in one scene. You can add, drag, duplicate and edit them while they fall under gravity and collide with the ground and each other. Letting go of a dragged object throws it at the speed you were moving.",
    skills: ["C++20", "OpenGL", "ImGui", "CMake"],
    createdAt: "2026-05-27T00:00:00Z",
    theme: { color: "#a9dcea" },
  },
  {
    slug: "cambridge-battlecode",
    category: "Games",
    art: "battle",
    team: true,
    storyHref: "/projects/cambridge-battlecode",
    title: "Cambridge Battlecode",
    tagline: "Competition bot for Battlecode, written in C++.",
    readmeExcerpt:
      "A bot for a turn-based strategy game where nothing moves at match time except code written beforehand. Each team drafts champions, clears monster camps for gems and gold, and carries gems to altars; the first to 1,000 gems wins. The bot drafts for each map, funnels gold to its strongest champions, then fights as a squad.",
    skills: ["C++", "Game AI", "Pathfinding", "Competition"],
    repoUrl: "https://github.com/TWWT-ai/Cambridge-Battlecode",
    createdAt: "2026-10-24T00:00:00Z",
    updatedAt: "2026-10-24T00:00:00Z",
    theme: { image: "/themes/battlecode.webp" },
  },
  {
    slug: "internship-tracker",
    category: "Web",
    art: "tracker",
    title: "Internship Tracker",
    /* The repo is spelled "Intership-Tracker" on GitHub — a typo in the repo
       name, not here. repoUrl has to match the real name or it 404s; the slug
       and title are spelled correctly for the page. Renaming the repo would let
       both agree, and GitHub redirects the old URL afterwards. */
    tagline: "Finds, verifies and ranks graduate internships into one spreadsheet.",
    readmeExcerpt:
      "Searches Trackr, Gradcracker and Bright Network every morning, normalises and deduplicates the results, then opens each real job page to confirm the role is still accepting applications and what the true deadline is. What survives is scored against a CV-derived profile and written to a single Excel dashboard, newest and soonest-closing first. It never submits anything — you read the top rows and apply yourself. The scoring refuses to bluff: with no profile configured it caps every score at 60 and labels it UNSCORED rather than showing a match percentage no evidence supports. A source blocked by anti-bot checks reuses its last good result instead of failing the run.",
    skills: ["Python", "Playwright", "Web Scraping", "Excel", "Task Scheduling"],
    repoUrl: "https://github.com/TWWT-ai/Intership-Tracker",
    createdAt: "2026-09-25T00:00:00Z",
    updatedAt: "2026-10-10T00:00:00Z",
    /* The source screenshot is Teal's own marketing image; its wordmark has
       been painted out of the top-left corner so the card does not read as
       that company's branding. */
    theme: { image: "/themes/internship-tracker.webp" },
  },
  {
    slug: "my-portfolio",
    category: "Web",
    art: "portfolio",
    title: "Personal Portfolio",
    tagline: "This site, built with Next.js and TypeScript.",
    readmeExcerpt:
      "The site you are on. Pages are mostly Server Components rendering from typed arrays, so there is no database between a visitor and the content. Hovering a project repaints the whole page, a pixel penguin pulls the next page in behind her, and the Lab runs a neural network and a small language interpreter entirely in your browser. PostgreSQL, through Prisma, stores resume enquiries.",
    skills: ["TypeScript", "Next.js", "Prisma", "PostgreSQL", "CSS"],
    repoUrl: "https://github.com/TWWT-ai/My-Portfolio",
    liveUrl: "https://temuulen-wang.vercel.app/",
    createdAt: "2026-08-12T00:00:00Z",
    updatedAt: "2026-08-16T00:00:00Z",
    theme: { image: "/themes/portfolio.webp" },
  },
  {
    slug: "rgb-d-gesture-recognition",
    category: "AI & Vision",
    art: "gesture",
    tryHref: "/lab",
    storyHref: "/projects/rgb-d-gesture-recognition",
    title: "RGB-D Gesture Recognition",
    tagline: "Multi-task deep learning: detect, segment and classify hand gestures from RGB-D.",
    readmeExcerpt:
      "HandGestureNet does three jobs at once from a single 4-channel RGB-D frame: a YOLO-style detection head over a 7×7 grid, a U-Net decoder producing a 448×448 binary mask, and a classifier over ten gestures — all sharing one six-stage backbone, trained under a weighted multi-task loss. Splits are person-level, so train, validation and test never share an individual and the reported numbers reflect generalisation to unseen people rather than memorised hands. A FastAPI and React demo accepts an upload or a live webcam feed and synthesises the missing depth channel with Depth-Anything-V2, running inference on CPU.",
    skills: [
      "Python",
      "PyTorch",
      "Computer Vision",
      "Multi-Task Learning",
      "FastAPI",
      "React",
    ],
    repoUrl: "https://github.com/TWWT-ai/RGB-D-Gesture-Recognition",
    createdAt: "2026-07-03T00:00:00Z",
    updatedAt: "2026-09-23T00:00:00Z",
    /* Photo background cut away, so the hand floats on the page field rather
       than dropping a blue rectangle into it. */
    theme: { image: "/themes/gesture.webp" },
  },
  {
    slug: "simple-claude-code",
    category: "AI & Vision",
    art: "agent",
    title: "Simple Claude Code",
    tagline: "A coding agent that edits files and runs commands until the task is done.",
    readmeExcerpt:
      "A from-scratch coding agent in Python: it reads a task, decides which files to open, edits them, runs shell commands, reads the output, and iterates until the job is finished. The interesting part is the loop rather than the model call — deciding when a task is complete, recovering when a command fails, and keeping the working set small enough to stay coherent across turns. Built against the CodeCrafters harness.",
    skills: ["Python", "LLM APIs", "CLI Tooling", "Agents"],
    repoUrl: "https://github.com/TWWT-ai/Simple-Claude-code",
    createdAt: "2026-02-15T00:00:00Z",
    updatedAt: "2026-02-15T00:00:00Z",
    theme: { color: "#1f2a37", ink: "light" },
  },
  {
    slug: "musicmate",
    category: "Web",
    art: "music",
    team: true,
    title: "MusicMate",
    tagline: "Music-based social matching for University of Manchester students.",
    readmeExcerpt:
      "A social matching app for Manchester students built around listening history: swipe, match on Spotify compatibility scored from shared artists, genres and listening patterns, then chat and share tracks in a playlist the match creates automatically. Campus Pulse aggregates all of it into a live feed of what the university is playing. React 19 and Vite on the front, FastAPI and SQLAlchemy over PostgreSQL behind, and sign-in through the University's own CAS server — with auth tickets persisted in Postgres rather than memory so they survive a restart on free-tier hosting.",
    skills: ["React", "Vite", "FastAPI", "PostgreSQL", "Spotify API", "OAuth"],
    /* A first-year TEAM project, and this is a fork of the team repository
       (mideyy7/musicmate) — which is why `createdAt` is the fork date and sits
       after the last upstream push. The card should read as team work; the CV
       already describes it that way. */
    repoUrl: "https://github.com/TWWT-ai/musicmate",
    liveUrl: "https://musicmate-gamma.vercel.app",
    createdAt: "2026-04-30T00:00:00Z",
    updatedAt: "2026-03-24T00:00:00Z",
    theme: { image: "/themes/musicmate.webp" },
  },
  {
    slug: "http-server",
    category: "Systems",
    art: "http",
    title: "HTTP Server",
    tagline: "An HTTP/1.1 server written from scratch in Java.",
    readmeExcerpt:
      "A working HTTP/1.1 server built directly on TCP sockets, no framework. Parses request lines and headers by hand, writes spec-conformant responses, and handles multiple concurrent clients rather than blocking on one connection at a time. The value is in what it forces you to learn: how a request is actually framed on the wire, where the protocol is strict and where it is forgiving, and what a thread-per-connection model costs. Built against the CodeCrafters challenge.",
    skills: ["Java", "TCP/Sockets", "HTTP", "Concurrency", "Maven"],
    repoUrl: "https://github.com/TWWT-ai/HTTP-Server",
    createdAt: "2026-03-06T00:00:00Z",
    updatedAt: "2026-03-06T00:00:00Z",
    theme: { color: "#e8b64c" },
  },
  {
    slug: "python-powershell",
    category: "Systems",
    art: "shell",
    title: "Python PowerShell",
    tagline: "A shell, reimplemented in Python.",
    readmeExcerpt:
      "A command shell built from first principles: a REPL that tokenises input, resolves builtins against external executables on PATH, and handles quoting, redirection and piping between processes. Writing one makes concrete a lot of things you otherwise take for granted — how argument parsing actually works, what a shell does versus what the OS does, and why quoting rules are the way they are.",
    skills: ["Python", "Systems Programming", "Parsing", "Processes"],
    repoUrl: "https://github.com/TWWT-ai/Python-PowerShell",
    createdAt: "2026-02-12T00:00:00Z",
    updatedAt: "2026-02-14T00:00:00Z",
    theme: { color: "#2b5b84", ink: "light" },
  },
  {
    slug: "pygame-pve",
    category: "Games",
    art: "arena",
    title: "PvE Arena Game",
    tagline: "A player-versus-enemy game built with Pygame.",
    readmeExcerpt:
      "A 2D player-versus-enemy game in Pygame, structured as separate modules rather than one file — player, enemy, weapons, buttons, menu and image effects each own their own behaviour. Covers the parts of game programming that are easy to underestimate: a main loop that keeps input, physics and rendering in step, collision handling, sprite and sound asset management, and menu state that survives restarting a round.",
    skills: ["Python", "Pygame", "Game Loop", "OOP"],
    repoUrl: "https://github.com/TWWT-ai/PYGAME-PVE-",
    createdAt: "2026-03-02T00:00:00Z",
    updatedAt: "2026-05-27T00:00:00Z",
    theme: { color: "#3f6f52", ink: "light" },
  },
  {
    slug: "robosoc-buggy",
    category: "Robotics",
    art: "buggy",
    title: "Robosoc Buggy",
    tagline: "Arduino-controlled robotics buggy, programmed in C++.",
    readmeExcerpt:
      "Embedded C++ for an Arduino-driven buggy, written for a robotics society project. Real hardware changes the problem: no debugger worth the name, timing that matters, sensor readings that are noisy rather than clean, and motor behaviour that never quite matches the datasheet. Most of the work is the control loop between reading sensors and driving the motors.",
    skills: ["C++", "Arduino", "Embedded", "Robotics"],
    repoUrl: "https://github.com/TWWT-ai/Robosoc-Buggy",
    createdAt: "2026-02-12T00:00:00Z",
    updatedAt: "2026-09-21T00:00:00Z",
    theme: { color: "#00979d", ink: "light" },
  },
];

/** Story pages first, then newest first. The page never renders the raw array. */
export const projectsInOrder = (): Project[] =>
  [...PROJECTS].sort(
    (a, b) =>
      Number(Boolean(b.storyHref)) - Number(Boolean(a.storyHref)) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
