export const GITHUB_USER = "ademmrewind";

/*
 * Hand-picked projects shown as large cards. Everything else public on the
 * GitHub profile is listed automatically under "more on github".
 * To feature a new project, add an entry here — `repo` must match the
 * repository name on GitHub.
 */
export const featured = [
  {
    repo: "LuniScan",
    title: "LuniScan",
    kind: "Security · Full-stack",
    summary:
      "Network asset inventory and authorized TCP service monitoring platform — a FastAPI backend with a React interface for keeping track of what runs on your network.",
    tags: ["Python", "FastAPI", "React", "PostgreSQL"],
    hue: "168",
  },
  {
    repo: "void-syndicate",
    title: "Void Syndicate",
    kind: "WebGL · Editorial",
    summary:
      "Cyber-brutalist 3D editorial landing page: a custom data-helix vortex in GLSL, torque-based scroll physics and Swiss typography.",
    tags: ["Three.js", "GLSL", "GSAP", "Vite"],
    hue: "265",
  },
  {
    repo: "neo-gravity",
    title: "Neo-Gravity Labs",
    kind: "WebGL · Interactive",
    summary:
      "Luxury avant-garde archive with WebGL geometry, simplex-noise shaders and tectonic UI transitions.",
    tags: ["Three.js", "Simplex noise", "Shaders"],
    hue: "200",
  },
  {
    repo: "Kaizen-Odyssey-Neo-Biophilic-3D-Studio-Experience",
    title: "Kaizen Odyssey",
    kind: "WebGL · Studio site",
    summary:
      "Organically minimal studio landing page with an ascending helix and liquid-glass GLSL shaders inspired by Zen philosophy.",
    tags: ["Three.js", "GSAP", "GLSL"],
    hue: "140",
  },
  {
    repo: "atelier-noire-3d-spiral",
    title: "Atelier Noire",
    kind: "WebGL · Gallery",
    summary:
      "Dark editorial site for a creative studio, centred on a full-screen 3D spiral image gallery with smooth scrolling.",
    tags: ["Three.js", "GSAP", "Lenis"],
    hue: "300",
  },
];

/* Snapshot used when the GitHub API is unreachable or rate-limited. */
export const fallbackRepos = [
  {
    name: "LuniScan",
    html_url: "https://github.com/ademmrewind/LuniScan",
    description:
      "Network asset inventory and authorized TCP service monitoring platform built with FastAPI and React.",
    language: "Python",
    homepage: null,
    fork: false,
    pushed_at: "2026-11-19T17:02:12Z",
  },
  {
    name: "guardservices",
    html_url: "https://github.com/ademmrewind/guardservices",
    description: null,
    language: null,
    homepage: null,
    fork: false,
    pushed_at: "2026-07-07T09:26:36Z",
  },
  {
    name: "Void",
    html_url: "https://github.com/ademmrewind/Void",
    description: "Void",
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2026-05-26T22:57:16Z",
  },
  {
    name: "neo-gravity",
    html_url: "https://github.com/ademmrewind/neo-gravity",
    description: "Luxury avant-garde WebGL landing page.",
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2026-05-15T08:30:05Z",
  },
  {
    name: "Kaizen-Odyssey-Neo-Biophilic-3D-Studio-Experience",
    html_url:
      "https://github.com/ademmrewind/Kaizen-Odyssey-Neo-Biophilic-3D-Studio-Experience",
    description: "Minimal 3D studio landing page.",
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2026-05-15T07:58:22Z",
  },
  {
    name: "void-syndicate",
    html_url: "https://github.com/ademmrewind/void-syndicate",
    description: "Cyber-brutalist 3D editorial landing page.",
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2026-05-15T07:19:27Z",
  },
  {
    name: "atelier-noire-3d-spiral",
    html_url: "https://github.com/ademmrewind/atelier-noire-3d-spiral",
    description: "3D spiral image gallery for a creative studio.",
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2026-05-15T06:33:42Z",
  },
  {
    name: "connecthub",
    html_url: "https://github.com/ademmrewind/connecthub",
    description: null,
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2025-10-11T19:36:55Z",
  },
  {
    name: "GoalMic",
    html_url: "https://github.com/ademmrewind/GoalMic",
    description: null,
    language: "JavaScript",
    homepage: null,
    fork: false,
    pushed_at: "2025-10-11T11:33:48Z",
  },
];
