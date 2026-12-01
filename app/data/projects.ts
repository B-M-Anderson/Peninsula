import { typeset } from "../lib/typeset";

export type Project = {
  title: string;
  description: string;
  /** One line shown on the collapsed row. Defaults to the description's first sentence. */
  summary?: string;
  githubUrl?: string;
  date: string;
  skills: string[];
  importantSkills?: string[];
  media?: "photo" | "video" | "both" | "none";
  aiUsage?: number;
  completion?: number;
  thumbnailUrl?: string;
  /** Same icon redrawn for the dark ground. Without it the light icon is used on both. */
  thumbnailDarkUrl?: string;
  imageUrl?: string;
  /** width / height of imageUrl, so the panel reserves the right space before it loads. */
  imageAspect?: number;
  wip?: boolean;
  terminated?: boolean;
  completed?: boolean;
  ongoing?: boolean;
  shelved?: boolean;
  /** YouTube link for the project — embedded on the project's detail panel. */
  videoUrl?: string;
  /** Kept out of the live site. Edit it here, publish it when it's ready. */
  draft?: boolean;
};

export const projects: Project[] = [
  {
    title: "Knight Light",
    summary: "A 3D-printed chess knight lamp with a smart bulb inside.",
    description: `A chess knight lamp. The shell is hollow white PLA with thin walls, so light comes through the plastic, and a Govee smart bulb sits inside the head. The shell clicks onto a separate base that holds the bulb socket, so the bulb can be swapped without cutting anything open.

The knight comes from Shuhmi's "Chess Set" model on Sketchfab. I smoothed it, hollowed it to about a 0.9 mm wall, and designed the base around the bulb and socket.`,
    date: "November 23, 2026",
    skills: ["3D Printing", "CAD", "Python", "trimesh", "Slicing", "Lighting"],
    importantSkills: ["3D Printing", "CAD", "Python"],
    media: "photo",
    aiUsage: 60,
    completion: 100,
    thumbnailUrl: "/thumbnails/knight-lamp.png",
    imageUrl: "/Previews/KnightLamp.png",
    imageAspect: 960 / 1480,
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "JewelBot",
    summary: "A chess engine written in Julia, playing on Lichess as JewelBot, being taught to judge positions with a learned evaluation.",
    description: `**JewelBot** is a chess engine written from scratch in **Julia**. It plays on bitboards and searches with negamax, alpha-beta pruning, MVV-LVA move ordering, quiescence search and iterative deepening, and it speaks UCI, so any chess GUI can play it.

**How it is measured.** The engine plays matches against Stockfish limited to 1320 Elo using Cute Chess, with a fixed time control and a book of opening positions, so the same experiment can be repeated after every change. Its first version scored about even with that opponent.

**What it gets wrong.** Its evaluation only counts material, so it has no sense of where pieces belong. That is the next thing to fix: a piece-square-table evaluation trained on positions with Texel tuning, which later becomes the first layer of a small neural network.

**On Lichess** it plays as the bot account JewelBot: https://lichess.org/@/JewelBot

You can also play it right here on this site: https://www.bennett-anderson.com/chess

To see how it searches, scores positions and spends its time, read how it works: https://www.bennett-anderson.com/chess/read

**Built with** Julia, UCI, Cute Chess and Stockfish for testing, and lichess-bot.`,
    date: "November 25, 2026",
    skills: ["Julia", "Chess Engines", "Search Algorithms", "Bitboards", "UCI", "Texel Tuning", "Machine Learning"],
    importantSkills: ["Julia", "Search Algorithms", "Machine Learning"],
    media: "none",
    aiUsage: 50,
    completion: 25,
    thumbnailUrl: "/thumbnails/jewel.png",
    thumbnailDarkUrl: "/thumbnails/jewel-dark.png",
    wip: true,
    ongoing: false,
    terminated: false,
    completed: false,
    shelved: false,
  },

  {
    title: "Half-Blade Bed Scraper",
    summary: "A one-piece, print-in-place bed scraper that holds half a single-edge razor blade at 10°.",
    description: `A print bed scraper that holds half of a single-edge razor blade at a low 10° angle, so it slides under a print without digging into the plate.

It prints as one piece with no screws. The blade slides in from the side along a slot, and its folded spine sits in a channel against a solid wall, so pushing into a stuck print can't shove the blade back into the handle. A small printed spring tooth locks the blade in. A paperclip through the hole on the other side pushes it out to swap.

The handle sits about 10 mm off the bed to keep your knuckles clear. It has a guard, a finger rest, grooves underneath, knurled sides, and a round knob at the end that doubles as a hang hole.

Modeled in Python with trimesh and manifold3d.`,
    date: "November 16, 2026",
    skills: ["3D Printing", "Mechanical Design", "Print-in-Place", "Ergonomics", "Python", "trimesh", "manifold3d"],
    importantSkills: ["Mechanical Design", "3D Printing", "Print-in-Place"],
    media: "photo",
    aiUsage: 85,
    completion: 100,
    thumbnailUrl: "/thumbnails/half-blade-scraper.png",
    thumbnailDarkUrl: "/thumbnails/half-blade-scraper-dark.png",
    imageUrl: "/Previews/HalfBladeScraper.png",
    imageAspect: 1600 / 760,
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    // YT/SUBSTACK OFF: the description opened "After a few YouTube videos, ..." and credited a
    // tutorial before the thumbnail line: "This great video was a lot of help:"
    // https://youtu.be/f-lBA9Kq3T4?si=uDx0hGnT-V_UUTgt
    title: "Centrifuge Repair",
    description: `A dead centrifuge, fully disassembled on a folding table and assessed for issues. After some research, multimeter testing, capacitor replacements, soldering, and some blind luck, it's back to life! 

~(Thumbnail illustration by DataBase Center for Life Science (DBCLS) — CC BY 4.0, creativecommons.org/licenses/by/4.0)`,
    date: "August 21, 2026",
    skills: ["Electronics", "Repair", "Troubleshooting", "Lab Equipment", "Soldering", "Eppendorf 5415D"],
    importantSkills: ["Electronics", "Repair", "Troubleshooting"],
    media: "video",
    aiUsage: 0,
    completion: 100,
    thumbnailUrl: "/thumbnails/centrifuge.png",
    thumbnailDarkUrl: "/thumbnails/centrifuge-dark.png",
    videoUrl: "https://www.youtube.com/watch?v=7f_vMT50zss",
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "PiTV",
    description: `An old Sony CRT television, a Raspberry Pi, and a phone-friendly web remote is all that's needed to stream anything you want to a classic (heavy) piece of machinery.

**The hardware.** The Pi outputs HDMI, which an active converter turns into composite video, feeding into the CRT's RCA inputs. Getting there meant opening the set up, splicing some cables, and soldering... then resoldering connections between all 3 elements while maintaining accessibility. 

**The remote** is a web page served off the Pi and opened on any typical device. Making it easy to control without an app, remote, or anything, which although potentially leaves some security gaps, if someone wants to change the channel that badly I'll let it slide. It shows what's playing with a scrub bar and running time, transport controls, a loop toggle, a volume slider, and a library of everything on the Pi. Paste any video URL and it plays that instead.

When not in use, or when using late, there's a sleep timer that tells the Pi when to stop the stream. It's the single feature a CRT in a bedroom actually needs, and it's also something most smart TVs don't make easy. All moments of stoppage, whether pausing, restarting, or sleeping saves the current status so you can kick right back off where you left it when it's booted back up.

Finished and in use playing Wii, watching The Matrix, and eventually for use in an art installation (it was technically a commissioned project).`,
    date: "June 20, 2026",
    skills: ["Raspberry Pi Zero 2 W", "Linux", "Web Development", "Hardware", "Electronics", "Home Automation", "UI Design"],
    importantSkills: ["Raspberry Pi", "Hardware", "Web Development"],
    media: "video",
    aiUsage: 30,
    completion: 100,
    thumbnailUrl: "/thumbnails/pitv.png",
    thumbnailDarkUrl: "/thumbnails/pitv-dark.png",
    videoUrl: "https://www.youtube.com/watch?v=P2h4f3itk0k",
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "Local-LLM Site Concierge",
    summary: "askB.AI: a small language model on a desktop in my house that answered visitors' questions about me. Retired.",
    description: `**askB.AI** was a page on this site, answered by a small language model running on an old desktop in my house. No cloud inference, no API key, no data centre.

**It's finished and no longer in use.** I retired it in November 2026, and the same desktop now runs JewelBot, my chess engine, which has its own entry in this list. The picture is a real answer from the last time I switched it on. It's mostly right, but it says it ran independently of external servers, when questions actually passed through Vercel and Upstash.

**The plumbing was the hard part, not the model.** My desktop sits behind NAT, and I wasn't willing to forward a port to run a toy. So the connection only ever ran outward: the Vercel route pushed a job onto an Upstash Redis queue, the desktop long-polled that queue over HTTPS, ran the question against a local Ollama model, and wrote the answer back under the job's id. Nothing ever reached in. The desktop also published a heartbeat with a short TTL — if it went stale the site knew the node was down and said so, in plain language, with links, instead of hanging.

**Making a public-facing model behave** was most of the remaining work, and it was layered rather than clever:
- A **regex pre-filter** refused instruction-extraction and override attempts before the model was ever called, so the cheapest attacks cost nothing to defend.
- A **hardened system prompt** answered about me only from the profile sections it was given, in third person, and said it didn't know rather than fill a gap. Private topics, opinions I hadn't shared, and anything that would commit me to work got a fixed reply before the model was ever called.
- **Deterministic rails** caught two specific failure modes a prompt alone wouldn't reliably prevent: impersonating me, and making commitments on my behalf — replying to an offer, agreeing to a date, accepting anything. Those were intercepted rather than negotiated with.
- **Everything failed closed.** A model error, a relay error, a malformed job — all of them produced no answer, which showed up as the honest offline message. A wrong answer about a real person is worse than no answer.

**How it answered in the end.** My profile lived in a private repository, split into short sections. A small router picked the one or two sections that fit each question, without using the model, and the model only saw those. Every answer was written fresh. Twice a month a scheduled job updated the profile from my projects, posts and resume, tested it, and rolled back if anything broke. For a more careful answer, an **Extended thinking** switch read more of the profile and wrote three drafts, keeping the one that stuck closest to it. That took a minute or two longer. (The model could also reason step by step, but on this CPU that ran past six minutes before it even started answering.)

**What it got wrong.** It was a 4-billion-parameter model on a CPU, so it made mistakes. It could invent details, pick the wrong section and answer a slightly different question, mangle dates and numbers, misstate or overstate my views, and say something wasn't available when it was. The profile could be up to two weeks out of date, and when my desktop was off it didn't answer at all.

**What the visitor saw.** The \`/ask\` page showed which model was loaded, the machine it was running on, your position in the queue, and whether the desktop was even awake. When the desktop was off, the page still showed the last numbers it had reported and said when that was, instead of an empty panel. There was a passphrase fast-lane that jumped the queue for people I'd given it to. It was deliberately un-magical: the point was that a small model on a normal computer in a house can do this, and you could watch it happen.

**Built with** Next.js API routes and Upstash Redis on the site side; a single-file Python poller, Ollama and systemd on the desktop side.

Running a model hard on a machine like that was a lot to ask of it: it often shut down, and the automatic restarts didn't always work.`,
    githubUrl: "https://github.com/B-M-Anderson/peninsula",
    date: "September 23, 2026",
    skills: [
      "Local LLMs",
      "Ollama",
      "System Design",
      "Security Design",
      "Prompt Engineering",
      "Next.js",
      "API Routes",
      "Redis",
      "Python",
      "systemd",
    ],
    importantSkills: ["Local LLMs", "System Design", "Security Design"],
    media: "photo",
    imageUrl: "/Previews/AskBAI.png",
    imageAspect: 1584 / 1562,
    aiUsage: 80,
    completion: 100,
    thumbnailUrl: "/thumbnails/concierge.png",
    thumbnailDarkUrl: "/thumbnails/concierge-dark.png",
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "Lit Explorer",
    description: `A local-first desktop app for reading into gene therapy and drug development, with an on-device AI assistant. Built for a reader who is technically strong but newer to biology — me.

**The problem it solves.** Reading unfamiliar literature is a vocabulary problem before it is a comprehension problem. You hit a term, you leave the paper to look it up, you lose the thread, and twenty minutes later you are six tabs deep in something unrelated. Lit Explorer keeps everything in one window so the paper never leaves the screen.

**What's in it**
- **New Releases** — a live feed from bioRxiv, medRxiv and Europe PMC filtered to my topics, so there's always something current to read.
- **Explore** — filter a hand-curated corpus of 39 resources by tier and tag, or search all of Europe PMC live.
- **Reader** — open-access full text where it exists, metadata where it doesn't, plus imported PDFs. Highlight any term and press \`Ctrl+L\` to have it explained, or \`Ctrl+H\` for its history — how the concept developed, not just what it means. Answers are grounded in the article you're actually reading.
- **Library** — foldered bookmarks, a persistent glossary built from every term you've looked up (exportable as Markdown), and recently-read tracking.
- **Curriculum** — an interactive gene-therapy roadmap whose milestones link straight into the corpus, so "learn this field" becomes an ordered path rather than a pile of papers.
- **Related work** — references, citing articles and similar papers in the reader's side panel.
- **Semantic recommendations** — local embeddings rank the corpus against what I've bookmarked and looked up, falling back to tag-matching when offline.
- **System-wide lookup** — highlight text anywhere on the desktop and a global hotkey sends it to the app.

**Focus Reader**, the part I'm most pleased with, is a different way of reading entirely. The paper is shown one word at a time in a fixed position so your eyes never move — RSVP — narrated by a local voice, with the word display driven by the audio's own per-word timings, so the flashing word *is* the word being spoken. The figure panel swaps to whichever figure or table the current sentence just mentioned. A rolling few seconds of microphone is always being transcribed, so you can say "stop", "faster", "go back", "next figure" without touching anything; say the activation phrase and you can ask a question out loud, get an answer grounded in the sentence you were on, read aloud, and then reading resumes where it left off.

**Everything runs on the machine.** Ollama serves the chat model and the embedding model; piper and faster-whisper handle speech on the CPU. No API keys, no accounts, and nothing about what I read leaves the laptop — which matters more than it sounds when the reading list itself is the sensitive part.

**Built with** Electron and React on electron-vite, with a main process split into modules for the model client, the live sources, PDF handling, recommendations, the voice pipeline and a plain JSON store — no database, because the data is small and a file I can read is worth more than a schema.
 
- demo video coming soon`,
    githubUrl: "https://github.com/B-M-Anderson/lit-explorer",
    date: "August 17, 2026",
    skills: [
      "Electron",
      "React",
      "TypeScript",
      "Ollama",
      "Local LLMs",
      "Vite",
      "Europe PMC API",
      "Speech Recognition",
      "UI Design",
    ],
    importantSkills: ["Electron", "React", "Local LLMs", "UI Design"],
    media: "none",
    aiUsage: 75,
    completion: 80,
    thumbnailUrl: "/thumbnails/lit-explorer.png",
    thumbnailDarkUrl: "/thumbnails/lit-explorer-dark.png",
    wip: true,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "Video Production Workflow",
    description: `Two Linux desktop apps that take a video from "it's on my phone" to "it's in the recording". Built because the individual pieces all exist and none of them fit together. All I have to do is choose what clips I want moved, put them in order of when and how I want to talk about them, and begin presenting in OBS to be later trimmed down and edited in Kdenlive (I use EndeavorOS)

**iPhone Import** browses the camera roll over USB and copies what I select into a project folder. That sounds trivial and isn't: on this machine ifuse silently returns corrupt data for large files. The same 183 MB clip read three times gave three different checksums, at identical file size, with damage starting on a 64 KiB boundary and no USB error logged anywhere. Roughly a third of 4 MB chunks come back wrong on any given read — which is where a long-standing "some of my imports are broken" problem turned out to come from.

The fix is a verified copy: read each chunk, drop it from the page cache, read it again, and only accept it when two reads agree. Corruption is random per read, so agreement is strong evidence of correctness — and copies built this way are reproducible where plain copies never are. Every file is then decoded end to end before it counts as imported, and anything that fails is deleted and reported rather than left on disk looking fine.

**Video Deck Studio** is the other half. Order the clips by dragging; mark in and out points that apply instantly, because they're stored as marks rather than re-encoded, so trimming ruthlessly costs nothing; hide what you've skipped; and present the result into OBS.

Its most useful feature is **pairs**: two clips joined into one item, composited into a single frame — a screen recording of a demo beside the phone video of the same thing. Pairs open a two-track timeline where you drag one clip against the other to line them up and drag either end of either clip to trim it. Both sides are scaled to *fit* their half of a 1920×1080 frame and padded, so neither can ever crop the other, and the layout picks itself: two portrait clips sit side by side, two landscape ones stack.

**The preview is a real render.** The obvious approach — one live filter graph in the player — was built first and then measured against an actual render, and the two disagreed: mpv drives its filter graph from its own playback position, so trims there don't mean what they mean to ffmpeg. Trims would have previewed as one thing and exported as another. Instead the editor renders a small 360p window around the playhead through the identical code path as the final export, and the two were then verified frame by frame. Presenting plays a full-resolution render, never the proxy.

**Working with Wayland rather than against it.** Window embedding doesn't exist, and OBS binds its capture to a specific window — so the player is one long-lived window that OBS is pointed at once, and everything else is driven over its JSON IPC socket.

**Built with** Python and PyQt6, driving mpv and ffmpeg, on top of libimobiledevice for the phone.

~(Written to make my own videos; still growing as I hit new limitations.)`,
    githubUrl: "https://github.com/B-M-Anderson/video-workflow",
    date: "August 29, 2026",
    skills: [
      "Python",
      "PyQt6",
      "FFmpeg",
      "mpv IPC",
      "OBS Studio",
      "Linux",
      "Wayland",
      "libimobiledevice",
      "Video Processing",
      "UI Design",
    ],
    importantSkills: ["Python", "FFmpeg", "Video Processing", "UI Design"],
    media: "video",
    aiUsage: 90,
    completion: 80,
    thumbnailUrl: "/thumbnails/video-workflow.png",
    thumbnailDarkUrl: "/thumbnails/video-workflow-dark.png",
    wip: true,
    ongoing: true,
    terminated: false,
    completed: false,
    shelved: false,
  },

  {
    // YT/SUBSTACK OFF: two bullets were removed from this description:
    // - A **Recent posts** feed that pulls in my YouTube and Substack uploads by itself every 15 minutes.
    // - An **activity.mlx** tab in the MATLAB view with my latest videos, posts and GitHub commits (the plain view has the same thing under the project list), plus editor tabs that open and close like the real program.
    title: "Bennett-Anderson.com",
    description: `**You're looking at this one!**

My personal website, built from scratch with **Next.js, TypeScript and Tailwind CSS** and hosted on **Vercel** with a custom domain.

It started in November 2025 as a project list and a resume. It's been redesigned twice since then, the second time into the brown and tan look it has now, and a lot got added along the way:
- **askB.AI**, where a small language model on an old desktop in my house answered questions about me. It's retired now, and has its own entry in this list.
- Software-themed versions of three pages, each with a plain view that phones get by default. Projects is a MATLAB desktop with a working Command Window, askB.AI is a Jupyter notebook and Contact is a plasmid map.
- A darkroom photo gallery, and a hidden vault page if you know my cat's name.
- A small local editor so I can add projects without hand-editing TypeScript.
- A full pass on accessibility, page metadata and load speed.

Feel free to look through the code on GitHub, it was my first public repository.
(It took me a while to realize I didn't need to push every change to see it working, so the early commits are messy and there are a lot of them.)

Note: I learned TypeScript web development mostly from LLMs early on, and most of the newer features were built with AI coding tools, with me deciding what gets built, reviewing it and testing it.
The more I work on this site, the more of it I can do on my own.`,
    githubUrl: "https://github.com/B-M-Anderson/peninsula",
    date: "November 17, 2026",
    skills: [
      "Web Development",
      "UI Design",
      "Responsive Design",
      "Git & GitHub",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Accessibility",
      "Vercel",
    ],
    importantSkills: ["TypeScript", "Web Development", "UI Design", "Responsive Design", "Git & GitHub"],
    media: "none",
    aiUsage: 55,
    completion: 100,
    thumbnailUrl: "/thumbnails/favicon.png",
    thumbnailDarkUrl: "/thumbnails/favicon-dark.png",
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },

  {
    title: "MP3 Merger / Cross-Fader",
    description: `A quick **Python** project for blending multiple MP3 files with **smooth crossfades**, **dynamic EQ tweaks**, and **audio visualization**. Made to give a **gift CD** some personal touch. Likely to be updated soon in the future!

~(Section update & video demo coming soon)`,
    githubUrl: "https://github.com/B-M-Anderson/mp3-Playlist-Crossfader",
    date: "November 24, 2025",
    skills: ["Python", "Audio Processing", "Git & GitHub", "pydub", "matplotlib"],
    importantSkills: ["Python", "Audio Processing"],
    media: "video",
    aiUsage: 60,
    completion: 65,
    thumbnailUrl: "/thumbnails/mp3.png",
    thumbnailDarkUrl: "/thumbnails/mp3-dark.png",
    wip: false,
    ongoing: true,
    terminated: false,
    completed: false,
    shelved: false,
  },

  {
    title: "Custom Cat-Tree for Penny",
    description: `A **3D-modeled** (and soon hand made) cat tree designed specifically for Penny to enjoy next to my desk while I work.

Features **multiple levels**, **scratching posts**, and a **cozy hideaway** along with a bed *just* above desk-level to keep her entertained and comfortable.

Customer feedback: TBD
~photos and build process coming soon!`,
    githubUrl: "https://github.com/B-M-Anderson/Desk-Side-Cat-Tree",
    date: "November 25, 2025",
    skills: ["SolidWorks", "3D Modeling", "CAD", "Feline UX Design", "Hand-Manufacturing"],
    importantSkills: ["SolidWorks", "Feline UX Design"],
    media: "photo",
    aiUsage: 0,
    completion: 35,
    thumbnailUrl: "/thumbnails/CatTree.png",
    thumbnailDarkUrl: "/thumbnails/CatTree-dark.png",
    wip: false,
    ongoing: false,
    terminated: false,
    completed: false,
    shelved: true,
  },

  {
    title: "Resume Refresh",
    description: `Simple resume refresh using **LaTeX** to produce a **clean, modern design** that highlights my skills and experience effectively.

Project intended to demonstrate proficiency in LaTeX document creation and design.
Compiled in **XeLaTeX** using **AltaCV** document class, will be instated for all future applicable use-cases.

Visible on my mainpage as a downloadable PDF.`,
    githubUrl: "https://github.com/B-M-Anderson/resume-latex",
    date: "November 28, 2025",
    skills: ["LaTeX", "Attention to Detail", "Technical Communication", "Document Design", "Information Structuring"],
    importantSkills: ["LaTeX", "Technical Communication"],
    media: "photo",
    aiUsage: 30,
    completion: 100,
    thumbnailUrl: "/thumbnails/resume.png",
    thumbnailDarkUrl: "/thumbnails/resume-dark.png",
    imageUrl: "/Previews/BennettAndersonResume1.png",
    imageAspect: 1632 / 2112,
    wip: false,
    ongoing: false,
    terminated: false,
    completed: true,
    shelved: false,
  },
];

/** What the site renders. Drafts stay in the file but off the pages. */
export const publishedProjects: Project[] = projects.filter((p) => !p.draft);

export type ProjectStatus = "terminated" | "complete" | "ongoing" | "wip" | "shelved";

/**
 * The one badge a project shows. The status booleans above are independent,
 * so this resolves them in a fixed order — and an entry flagged `completed`
 * while its completion bar is still short reads as the working state it is,
 * not as done.
 */
export function statusOf(p: Project): ProjectStatus {
  if (p.terminated) return "terminated";
  const done = p.completion === undefined || p.completion >= 100;
  if (p.completed && done) return "complete";
  if (p.ongoing) return "ongoing";
  if (p.wip) return "wip";
  if (p.shelved) return "shelved";
  return "ongoing";
}

/** The one-line version shown on collapsed rows: the entry's own summary, or its first sentence. */
export function summaryOf(p: Project): string {
  if (p.summary) return p.summary;
  const line = p.description.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("~")) ?? "";
  const plain = line.replace(/\*\*|`|\*/g, "");
  const first = plain.split(/(?<=[.!?])\s+/)[0] ?? plain;
  if (first.length <= 150) return typeset(first);
  const cut = first.slice(0, 147);
  return typeset(`${cut.slice(0, cut.lastIndexOf(" ")).trimEnd()}…`);
}

/** The short ledger under headings: how much is here, how far along, how recently it moved. */
export function projectCounts() {
  const byStatus: Record<ProjectStatus, number> = { terminated: 0, complete: 0, ongoing: 0, wip: 0, shelved: 0 };
  let latest = 0;
  for (const p of publishedProjects) {
    byStatus[statusOf(p)] += 1;
    latest = Math.max(latest, new Date(p.date).getTime() || 0);
  }
  const latestLabel = latest
    ? new Date(latest).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : null;
  return { total: publishedProjects.length, byStatus, inProgress: byStatus.ongoing + byStatus.wip, latestLabel };
}

/** Projects that share the most skills with this one (Jaccard), newest first on ties. */
export function relatedProjects(p: Project, n = 3): Project[] {
  const bag = (x: Project) => new Set([...x.skills, ...(x.importantSkills ?? [])].map((s) => s.toLowerCase()));
  const mine = bag(p);
  return publishedProjects
    .filter((q) => q !== p)
    .map((q) => {
      const theirs = bag(q);
      const shared = [...mine].filter((s) => theirs.has(s)).length;
      const union = new Set([...mine, ...theirs]).size;
      return { q, score: union ? shared / union : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.q.date).getTime() - new Date(a.q.date).getTime())
    .slice(0, n)
    .map((r) => r.q);
}

/** URL-safe id for a project: the element id on /projects and its #hash deep link. */
export function projectSlug(p: Project): string {
  return p.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
