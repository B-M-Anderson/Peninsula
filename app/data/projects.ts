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
    description: `A lamp shaped like a chess knight. The shell is hollow white PLA with walls thin enough for light to come through, and there's a Govee smart bulb inside the head. It clicks onto a separate base that holds the bulb socket, so I can swap the bulb without cutting anything open.

The knight started as Shuhmi's "Chess Set" model on Sketchfab. I smoothed it, hollowed it to a wall of about 0.9 mm, and designed the base around the bulb and socket.`,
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
    summary: "A family of chess engines written in Julia, each judging positions its own way. Play them here or watch them on Lichess.",
    description: `**JewelBot** is a family of chess engines built from scratch in **Julia**. They share one board and one set of rules, and each is named after a gem and has its own way of judging a position.

**Emerald** searches millions of positions a move and scores them with a small neural network trained on about 248 million positions from Lichess. **Ruby** looks at every pair of pieces on the board through a hashed table small enough to fit in the processor's cache. **Sapphire** searches far fewer positions and leans on a small transformer, the kind of network chatbots are built on, to tell it which moves are worth a look. **Diamond** is the title for whichever gem is strongest on all four cores of my desktop, and it only plays on Lichess.

To measure them, each version plays around 100 games against Stockfish held to a set rating, and the gems play each other. Emerald 1.2 comes out at about 2950 on that scale. The first version, which only counted pieces, was about 1250.

They know the endgame exactly once five pieces or fewer are left, and they can think during your turn if you let them.

Play them on this site: https://www.bennett-anderson.com/chess

Read how they work: https://www.bennett-anderson.com/chess/read

Watch on Lichess: https://lichess.org/@/JewelBot

**Built with** Julia, PyTorch, UCI, lichess-bot and Syzygy tables, with Stockfish for testing.`,
    date: "November 25, 2026",
    skills: ["Julia", "Chess Engines", "Search Algorithms", "Bitboards", "UCI", "Neural Networks", "Machine Learning"],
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
    description: `A print bed scraper that holds half of a single-edge razor blade at a low 10° angle, so it gets under a print without digging into the plate.

It prints in one piece and needs no screws. The blade slides into a slot from the side, with its folded spine in a channel against a solid wall, so pushing into a stuck print can't shove the blade back into the handle. A small printed spring tooth locks it in, and when it's time to swap blades you push it out with a paperclip through the hole on the other side.

The handle sits about 10 mm off the bed to keep your knuckles clear. It has a guard, a finger rest, grooves underneath, knurled sides, and a round knob on the end that doubles as a hang hole.

I modeled it in Python with trimesh and manifold3d.`,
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
    summary: "A dead lab centrifuge taken apart, diagnosed and brought back to life.",
    description: `A dead centrifuge, fully disassembled on a folding table and checked over for problems. After some research, multimeter testing, capacitor replacements, soldering, and some blind luck, it's back to life!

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
    summary: "An old Sony CRT turned into a streaming TV with a Raspberry Pi and a web remote.",
    description: `An old Sony CRT television, a Raspberry Pi, and a phone-friendly web remote are all that's needed to stream anything you want to a classic (heavy) piece of machinery.

**The hardware.** The Pi outputs HDMI, which an active converter turns into composite video, feeding into the CRT's RCA inputs. Getting there meant opening the set up, splicing some cables, and soldering... then resoldering the connections between all 3 parts while keeping everything accessible.

**The remote** is a web page served off the Pi that opens on any typical device, so it's easy to control without an app or a physical remote. That potentially leaves some security gaps, but if someone wants to change the channel that badly I'll let it slide. It shows what's playing with a scrub bar and running time, and has playback controls, a loop toggle, a volume slider, and a library of everything on the Pi. Paste any video URL and it plays that instead.

If you're watching late, there's a sleep timer that tells the Pi when to stop the stream. It's the one feature a CRT in a bedroom actually needs, and a lot of smart TVs don't make it easy. Whether you pause, restart or it goes to sleep, it saves where you were, so you can pick right back up when it's booted again.

It's finished and in use playing Wii and watching The Matrix, and it'll eventually be part of an art installation (it was technically a commissioned project).`,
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
    description: `**askB.AI** was a page on this site where a small language model running on an old desktop in my house answered questions about me, with no cloud inference and no API key.

I retired it in November 2026, and that desktop now runs JewelBot, my chess engine, which has its own entry in this list. The picture is a real answer from the last time I switched it on. It's mostly right, but it says it ran independently of external servers, when questions actually passed through Vercel and Upstash.

**The plumbing was the hard part.** My desktop sits behind NAT, and I wasn't willing to forward a port to run a toy, so the connection only ever ran outward. The Vercel route pushed a job onto an Upstash Redis queue, the desktop long-polled that queue over HTTPS, ran the question against a local Ollama model, and wrote the answer back under the job's id. The desktop also sent a heartbeat that expired quickly. If it went stale, the site knew the machine was down and said so in plain language, with links, instead of hanging.

Most of the remaining work was getting a public-facing model to behave, which took a few layers:
- A **regex pre-filter** refused attempts to pull out or override its instructions before the model was ever called, so the cheapest attacks cost nothing to defend.
- A **strict system prompt** had it answer about me only from the profile sections it was given, in third person, and say it didn't know when it didn't. Private topics, opinions I hadn't shared, and anything that would commit me to work got a fixed reply before the model was called.
- **Hard-coded checks** caught two things a prompt alone wouldn't reliably prevent, which were impersonating me and making commitments for me (replying to an offer, agreeing to a date, accepting anything). Those got intercepted.
- **Everything failed closed.** A model error, a relay error or a malformed job all produced no answer, which showed up as the offline message. A wrong answer about a real person is worse than no answer.

By the end, my profile lived in a private repository, split into short sections. A small router picked the one or two sections that fit each question without using the model, the model only saw those, and every answer was written fresh. Twice a month a scheduled job updated the profile from my projects, posts and resume, tested it, and rolled back if anything broke. For a more careful answer, an **Extended thinking** switch read more of the profile and wrote three drafts, keeping the one that stuck closest to it, which took a minute or two longer. The model could also reason step by step, but on this CPU that ran past six minutes before it even started answering.

It was a 4-billion-parameter model on a CPU, so it made mistakes. It could invent details, pick the wrong section and answer a slightly different question, mangle dates and numbers, misstate or overstate my views, and say something wasn't available when it was. The profile could be up to two weeks out of date, and when my desktop was off it didn't answer at all.

The \`/ask\` page showed which model was loaded, the machine it was running on, your position in the queue, and whether the desktop was even awake. When the desktop was off, the page still showed the last numbers it had reported and when that was. People I'd given a passphrase to could jump the queue. I kept it plain on purpose, so you could watch a small model on a normal computer in a house do this.

**Built with** Next.js API routes and Upstash Redis on the site side, and a single-file Python poller, Ollama and systemd on the desktop side.

Running a model hard on a machine like that was a lot to ask of it. It often shut down, and the automatic restarts didn't always work.`,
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
    summary: "A desktop app for reading gene therapy papers, with an AI assistant that runs on the laptop.",
    description: `A desktop app for reading about gene therapy and drug development, with an AI assistant that runs on the same machine. I built it for a reader who's technically strong but newer to biology, meaning me.

When I read unfamiliar papers, vocabulary is what stops me first. I hit a term, leave the paper to look it up, lose the thread, and twenty minutes later I'm six tabs deep in something unrelated. Lit Explorer keeps everything in one window so the paper stays on screen.

**What's in it**
- **New Releases** is a live feed from bioRxiv, medRxiv and Europe PMC filtered to my topics.
- **Explore** lets me filter a hand-picked set of 39 resources by tier and tag, or search all of Europe PMC live.
- **Reader** shows open-access full text where it exists and metadata where it doesn't, plus imported PDFs. I can highlight any term and press \`Ctrl+L\` to have it explained, or \`Ctrl+H\` for how the idea developed. Answers are grounded in the article I'm actually reading.
- **Library** has bookmarks in folders, a glossary built from every term I've looked up (it exports as Markdown), and a recently read list.
- **Curriculum** is an interactive gene therapy roadmap whose milestones link straight into those resources, so learning the field has an order to it.
- **Related work** puts references, citing articles and similar papers in the reader's side panel.
- **Recommendations** come from local embeddings that rank resources against what I've bookmarked and looked up, with tag matching as the fallback when offline.
- **Lookup anywhere** means I can highlight text anywhere on the desktop and send it to the app with a hotkey.

The part I'm most pleased with is **Focus Reader**. It shows the paper one word at a time in a fixed spot so my eyes never move (RSVP), narrated by a local voice, and the words are timed off the audio itself, so the word on screen is the word being spoken. The figure panel switches to whatever figure or table the current sentence just mentioned. The last few seconds from the microphone are always being transcribed, so I can say "stop", "faster", "go back" or "next figure" without touching anything. If I say the activation phrase I can ask a question out loud, hear an answer based on the sentence I was on, and then the reading picks up where it left off.

Everything runs on the laptop. Ollama serves the chat and embedding models, and piper and faster-whisper handle speech on the CPU. There are no API keys or accounts, and nothing about what I read leaves the machine, which matters more than it sounds when the reading list itself is the sensitive part.

**Built with** Electron and React on electron-vite. The main process is split into modules for the model client, the live sources, PDF handling, recommendations, the voice pipeline and a plain JSON store. I skipped a database because the data is small and I'd rather have a file I can read.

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
    summary: "Two Linux apps that get video from my phone into an OBS recording.",
    description: `Two Linux desktop apps that get a video from my phone into a recording. The individual pieces all existed and none of them fit together. Now all I have to do is pick which clips to move, put them in the order I want to talk about them, and start presenting in OBS, then trim and edit later in Kdenlive (I use EndeavorOS).

**iPhone Import** browses the camera roll over USB and copies what I select into a project folder. That sounds trivial, but on this machine ifuse silently returns corrupt data for large files. Reading the same 183 MB clip three times gave three different checksums at an identical file size, with damage starting on a 64 KiB boundary and no USB error logged anywhere. Roughly a third of 4 MB chunks come back wrong on any given read, which turned out to be why some of my imports had been broken for a long time.

The fix is a verified copy. It reads each chunk, drops it from the page cache, reads it again, and only accepts it when two reads agree. The corruption is random on each read, so two matching reads are strong evidence the chunk is right, and copies made this way come out the same every time, which plain copies never did. Every file also gets decoded end to end before it counts as imported, and anything that fails is deleted and reported.

**Video Deck Studio** is the other half. I drag clips into order, mark in and out points that apply instantly (they're stored as marks, so trimming doesn't re-encode anything), hide what I've skipped, and present the result into OBS.

Its most useful feature is **pairs**, where two clips become one item in a single frame, like a screen recording of a demo beside the phone video of the same thing. A pair opens a two-track timeline where I drag one clip against the other to line them up, and drag either end of either clip to trim it. Both are scaled to fit their half of a 1920×1080 frame and padded, so neither one can crop the other. Two portrait clips sit side by side and two landscape ones stack.

**The preview is a real render.** I first built it as one live filter graph in the player, then compared that against an actual render, and they disagreed. mpv drives its filter graph from its own playback position, so a trim there doesn't mean what it means to ffmpeg, and trims would have previewed one way and exported another. Now the editor renders a small 360p window around the playhead through the same code as the final export, and I checked the two against each other frame by frame. Presenting plays a full-resolution render.

Wayland doesn't allow window embedding, and OBS ties its capture to a specific window, so the player is one long-lived window that I point OBS at once. Everything else is controlled through its JSON IPC socket.

**Built with** Python and PyQt6, driving mpv and ffmpeg, on top of libimobiledevice for the phone.

~(Written to make my own videos, and still growing as I hit new limitations.)`,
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
    summary: "This website, built with Next.js and TypeScript.",
    description: `**You're looking at this one!**

My personal website, built from scratch with **Next.js, TypeScript and Tailwind CSS** and hosted on **Vercel** with a custom domain.

It started in November 2025 as a project list and a resume. It's been redesigned a few times since then, most recently around a leaf that's generated fresh on every visit, and a lot got added along the way:
- **askB.AI**, where a small language model on an old desktop in my house answered questions about me. It's retired now, and has its own entry in this list.
- A command prompt for jumping around the site (Ctrl or Cmd + K).
- A contact page drawn as a plasmid map.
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
    summary: "A Python script that crossfades MP3s together, made for a gift CD.",
    description: `A quick **Python** project for blending multiple MP3 files together with smooth crossfades, some EQ adjustments along the way, and audio visualization. I made it to give a gift CD a personal touch. Likely to be updated soon!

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
    summary: "A 3D-modeled cat tree for Penny to use next to my desk.",
    description: `A **3D-modeled** (and soon handmade) cat tree designed specifically for Penny to enjoy next to my desk while I work.

It has multiple levels, scratching posts, a cozy hideaway, and a bed *just* above desk level to keep her entertained and comfortable.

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
    summary: "My resume rebuilt in LaTeX.",
    description: `I rebuilt my resume in **LaTeX** for a clean, modern layout that shows my skills and experience well, and to show I can put a document together in LaTeX.

It's compiled in **XeLaTeX** with the **AltaCV** document class, which I'll keep using from here on.

You can download it as a PDF from my home page.`,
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

/** The home page's "Selected projects", by exact title, in the order shown. */
export const FEATURED_TITLES = ["JewelBot", "Local-LLM Site Concierge", "Centrifuge Repair"];

/**
 * The published projects that FEATURED_TITLES names, in that order. A title
 * that matches none (renamed or drafted) throws, so the build fails and says
 * which one instead of the project quietly leaving the home page.
 */
export function featuredProjects(): Project[] {
  return FEATURED_TITLES.map((title) => {
    const found = publishedProjects.find((p) => p.title === title);
    if (!found) throw new Error(`Featured project "${title}" is not a published project.`);
    return found;
  });
}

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
