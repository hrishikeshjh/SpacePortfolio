/**
 * Single configuration file for Hrishikesh Jha's portfolio transmission.
 * Populated from CV; all visible copy is casual, lowercase, and sarcastic.
 */

export const ICONS = {
  github:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
};

export const PROFILE = {
  name: "hrishikesh jha",
  handle: "hrishikesh",
  domain: "hrishikeshjha.xyz",
  url: "https://github.com/hrishikeshjh",
  age: 21,
  title: "pre final year organiser · gdg on campus tiu",
  role: "b.tech cse (ai/ml)",
  rotatingRoles: [
    "organiser, gdg on campus tiu",
    "robotics coordinator, takshila",
    "tech lead, sustainovate",
    "b.tech cse (ai/ml), tiu '28",
    "3× hackathon winner somehow",
  ],
  location: "kolkata, west bengal, india",
  coordinates: "22.57° n, 88.36° e",
  github: "https://github.com/hrishikeshjh",
  linkedin: "https://www.linkedin.com/in/hrishikeshjha1/",
  portraitUrl: "./portrait.f32?v=3",
  resumeUrl: "./resume/hrishikesh-jha-cv.pdf",
  contactEndpoint: "https://formspree.io/f/xaejprbl",
};

export const SOCIALS = [
  { label: "github", href: PROFILE.github, path: ICONS.github },
  { label: "linkedin", href: PROFILE.linkedin, path: ICONS.linkedin },
];

export const BIO_PARAGRAPHS = [
  [
    {
      text: "21, stuck in kolkata, pretending to be a functional b.tech cse (ai & ml) student at techno india university, escaping in 2028.",
    },
  ],
  [
    { text: "3× hackathon winner who somehow leads things at " },
    { text: "gdg on campus tiu", href: PROFILE.linkedin },
    {
      text: ", takshila, and sustainovate. i build computer vision, local llms, drones, ugvs, and full-stack apps until something stops smoking. survived asian international school in 2024. questionable commits on ",
    },
    { text: "github", href: PROFILE.github },
    { text: " and corporate politeness on " },
    { text: "linkedin", href: PROFILE.linkedin },
    { text: "." },
  ],
];

export const INTRO_SEQUENCE = [
  { blocks: ["oh great, you clicked."], hold: 1.4, clarity: 0.18 },
  { blocks: ["i'm hrishikesh.", "21. kolkata. send sleep."], hold: 1.9, clarity: 0.32 },
  { blocks: ["ai/ml, robotics, local llms.", "sleep sold separately."], hold: 1.8, clarity: 0.5 },
  { blocks: ["just scroll already."], hold: 1.6, clarity: 1.0 },
];

export const TUNNEL_BEATS = [
  {
    title: "hrishikesh",
    caption: "hrishikesh jha · 21 · kolkata · b.tech cse (ai/ml), tiu '28",
    portrait: true,
    x: 0,
  },
  {
    title: "3× winner",
    caption: "ibm day: technovate 2025 · zyro 2026 · sanjeevani 2025",
    x: -0.1,
  },
  {
    title: "iit kgp",
    caption: "runner-up, startup submit 2025 · top 9 teams, ai volution hackathon 2025",
    x: 0.1,
  },
  {
    title: "leader",
    caption: "organiser, gdg tiu · robotics coordinator, takshila · tech lead, sustainovate",
    x: -0.07,
  },
  {
    title: "speaks",
    caption: "english · hindi · bengali · maithili (plus python, c++, sql, and assembly)",
    x: 0.08,
  },
  {
    title: "github",
    caption: "questionable late-night commits · @hrishikeshjh",
    href: PROFILE.github,
    icon: ICONS.github,
    x: 0,
  },
];

export const PROJECTS = [
  {
    index: "01",
    title: "knull zone",
    name: "knull zone (serp-x)",
    blurb: "snake rescue bot & cave sim (nutty putty vibes) · a*, lidar & thermal victim detection",
    details: "/projects/knull-zone",
    href: "https://github.com/hrishikeshjh/KnullZone",
    tags: ["js", "a*", "lidar", "snake bot"],
    x: 0,
  },
  {
    index: "02",
    title: "ros 2 rover",
    name: "ros 2 rover virtual training",
    blurb: "hardware-free amr sim · ros 2 jazzy, gazebo harmonic, nav2 & slam toolbox",
    details: "/projects/ros-2-rover",
    href: "https://github.com/hrishikeshjh/ROS_2_rover_virtualtraining",
    tags: ["ros 2", "gazebo", "nav2", "slam"],
    x: -0.08,
  },
  {
    index: "03",
    title: "attention",
    name: "attention tracker oss",
    blurb: "open-source attention & engagement platform · fastapi, next.js 15 & esp32 relay",
    details: "/projects/attention-tracker-oss",
    href: "https://github.com/hrishikeshjh/AttentionTrackerOSS",
    tags: ["typescript", "fastapi", "next.js", "esp32"],
    x: 0.08,
  },
  {
    index: "04",
    title: "techno edu",
    name: "techno edu",
    blurb: "exam prep, visual roadmaps & rag ai mock tests · react, ts, sqlite & faiss",
    href: "https://github.com/hrishikeshjh/Techno_Edu",
    live: "https://technoedu-production.up.railway.app",
    tags: ["react", "typescript", "sqlite", "faiss"],
    x: -0.07,
  },
  {
    index: "05",
    title: "microplastics",
    name: "microplastic detection",
    blurb: "image classification with flask & tensorflow",
    details: "/projects/microplastic-detection",
    href: "https://github.com/hrishikeshjh/SIH-Microplastics",
    tags: ["python", "flask", "tensorflow"],
    x: 0.07,
  },
  {
    index: "06",
    title: "drone & ugv",
    name: "drone & ugv systems",
    blurb: "motors, sensors, bluetooth, local llms & web dashboards until it stops smoking",
    tags: ["embedded", "sensors", "bluetooth", "llms"],
    x: -0.06,
  },
  {
    index: "07",
    title: "campus saas",
    name: "campus management saas",
    blurb: "appsheet hub for complaints, events, notes, ai help, alumni, gigs & live classes",
    tags: ["appsheet", "automation", "dashboards"],
    x: 0.06,
  },
  {
    index: "08",
    title: "simtronix",
    name: "robotics simulator (simtronix)",
    blurb: "local webgpu workbench for arduino uno r3 & esp32 circuits",
    details: "/projects/robotics-simulator",
    href: "https://github.com/hrishikeshjh/Robotics_Simulator",
    tags: ["typescript", "webgpu", "avr8js", "arduino"],
    x: -0.06,
  },
  {
    index: "09",
    title: "freeandroid tv",
    name: "freeandroid-tv-os",
    blurb: "root-free android tv launcher, adb scripts, airplay 2 & aerial screensavers",
    details: "/projects/freeandroid-tv-os",
    href: "https://github.com/hrishikeshjh/FreeAndroid-TV-OS",
    tags: ["java", "android tv", "adb"],
    x: 0.06,
  },
];

export const SKILL_GROUPS = [
  { label: "languages", items: "python · javascript · c++ · c · sql · assembly (send help)" },
  { label: "ai/ml & cv", items: "machine learning · computer vision · opencv · image processing · local llms" },
  { label: "web", items: "react.js · next.js · node.js · express.js · tailwind css · html · css · rest apis" },
  { label: "databases", items: "mongodb · firebase · supabase" },
  { label: "hardware", items: "microcontrollers · microprocessors · sensors · motor drivers · bluetooth · embedded" },
  { label: "tools", items: "git · github · figma · appsheet · ollama · vosk · gtts" },
];

export const QUOTES = {
  grid: {
    text: "it works on my machine, which is technically someone else's problem now.",
    by: "hrishikesh, probably at 3 am",
  },
  describe: {
    text: "have you tried turning it off and pretending you never started it?",
    by: "senior engineering wisdom",
  },
};

export const DESCRIBE_PROMPTS = [
  "my esp32 only works when i look at it",
  "this model hit 99% accuracy on training data",
  "my ugv just drove into a wall at the hackathon",
  "ollama ate all 16 gb of my ram again",
  "another startup pitch deck at 2 am",
];

export const AUDIO_FILES = {
  music: "./audio/fragments.mp3",
  tune: "./audio/whoosh.mp3",
  scrub: "./audio/databend.mp3",
  think: "./audio/databend-think.mp3",
  avatar: "./audio/glitch-avatar.mp3",
  decode: "./audio/decode.mp3",
};

/**
 * Unified scroll journey timeline (normalized progress 0.0 → 1.0).
 */
export const CHAPTERS = [
  { id: "bio", label: "signal", start: 0.0, end: 0.05 },
  { id: "tunnel", label: "story", start: 0.05, end: 0.34 },
  { id: "work", label: "projects", start: 0.34, end: 0.65 },
  { id: "grid", label: "grid", start: 0.65, end: 0.74 },
  { id: "map", label: "kolkata", start: 0.74, end: 0.85 },
  { id: "rain", label: "monsoon", start: 0.85, end: 0.93 },
  { id: "vent", label: "vent", start: 0.93, end: 1.0 },
];
