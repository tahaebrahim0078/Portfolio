// Every piece of copy on the site lives here. Edit this file to change text,
// links, moves or stages — no component needs to be touched.

export const fighter = {
  first: "TAHA",
  last: "EBRAHIM",
  title: "Software Designer · Front-End Developer",
  bio: "I'm Taha Ebrahim — a software designer and front-end developer. I build fast, animated interfaces with React, Next.js and TypeScript, and I know my way around the back end with Node.js and MongoDB.",
  stats: [
    { label: "CLASS", value: "Front-End Developer" },
    { label: "STYLE", value: "React / Next.js" },
    { label: "WEAPON", value: "TypeScript" },
    { label: "PUBLIC REPOS", value: "16" },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/tahaebrahim0078" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/taha-ebrahim-24918b265/" },
    { label: "X", href: "https://twitter.com/tahaEbrahim0" },
    { label: "Instagram", href: "https://www.instagram.com/taha.ebraheem.31/" },
  ],
};

export const sections = [
  { id: "fighter", label: "Fighter" },
  { id: "moves", label: "Moves" },
  { id: "stages", label: "Stages" },
  { id: "challenge", label: "Challenge" },
];

// `power` is 1–10 and only drives the bar length. Tune the numbers to taste.
export const moves = [
  {
    group: "Special moves",
    note: "The main weapons",
    items: [
      { name: "React", input: "↓ ↘ → + P", power: 9 },
      { name: "Next.js", input: "→ ↓ ↘ + P", power: 9 },
      { name: "TypeScript", input: "← ↙ ↓ ↘ → + K", power: 8 },
      { name: "JavaScript", input: "↓ ↓ + P", power: 9 },
    ],
  },
  {
    group: "Combos",
    note: "Style and motion",
    items: [
      { name: "HTML & CSS", input: "P, P, K", power: 9 },
      { name: "Tailwind CSS", input: "P, K, P", power: 9 },
      { name: "Framer Motion", input: "↓ ↙ ← + K", power: 8 },
      { name: "GSAP", input: "→ → + K", power: 7 },
      { name: "MUI", input: "K, K, P", power: 7 },
    ],
  },
  {
    group: "Support",
    note: "Back-end assists",
    items: [
      { name: "Node.js", input: "↑ + P", power: 6 },
      { name: "Express", input: "↑ + K", power: 6 },
      { name: "MongoDB", input: "↓ + K", power: 5 },
    ],
  },
];

export const stages = [
  {
    name: "Fit & Lift Gym",
    blurb: "Bilingual (Arabic RTL / English) landing page for a gym, with GSAP scroll animation and a WhatsApp booking form.",
    tags: ["Next.js", "Tailwind", "GSAP"],
    img: "/stage-fit-lift.webp",
    live: "https://fit-lift-gym.vercel.app",
    source: "https://github.com/tahaebrahim0078/FIT-LIFT-GYM",
  },
  {
    name: "Test Drive",
    blurb: "Car test-drive platform: browse and filter cars, a multi-step booking flow, and customer and dealer screens.",
    tags: ["Next.js", "TypeScript", "React Query"],
    img: "/stage-test-drive.webp",
    live: "https://test-drive-ecru.vercel.app",
    source: "https://github.com/tahaebrahim0078/Test-Drive",
  },
  {
    name: "ChatFlow CRM",
    blurb: "SaaS marketing site for a chat CRM, with a dashboard preview, analytics charts, pricing and a contact form.",
    tags: ["Next.js", "Zustand", "Recharts"],
    img: "/stage-chatflow.webp",
    live: "https://connector-chat.vercel.app",
    source: "https://github.com/tahaebrahim0078/CRM-PORTFOLIO",
  },
  {
    name: "Mirror Shop",
    blurb: "E-commerce clothing store with a React front end and a Node.js and Express back end.",
    tags: ["React", "Node.js", "Express"],
    img: "/stage-mirror-shop.webp",
    live: "https://clothes-shop-affcb.web.app/",
    source: "https://github.com/tahaebrahim0078/Mirror-Shop-Front-End",
  },
  {
    name: "Nike",
    blurb: "Shoe store landing page built with React, Vite and Tailwind CSS.",
    tags: ["React", "Vite", "Tailwind"],
    img: "/stage-nike.webp",
    live: "https://nike-5b67f.web.app/",
    source: "https://github.com/tahaebrahim0078/Nike-Landing-Page",
  },
  {
    name: "Admin Dashboard",
    blurb: "Admin dashboard with charts, tables and data views, built with React and Vite.",
    tags: ["React", "Vite"],
    img: "/stage-admin.webp",
    live: "https://dashboardadmintaha.web.app/",
    source: "https://github.com/tahaebrahim0078/Admin-Dashboard",
  },
];

export const FORMSPREE_ID = "mgegrzpv";

// ---------- The film (default site) ----------

export const beatLabels = ["Start", "Blade", "Backlog", "Work", "Contact"];

export const filmCopy = {
  start: {
    eyebrow: "Front-end developer",
    lead: "I design and build fast, animated interfaces with React, Next.js and TypeScript.",
    work: "See the work",
    contact: "Contact",
  },
  blade: {
    eyebrow: "The blade",
    title: ["The tool changes.", "The craft stays."],
    lead: "Editor or blade, the job is the same: take something heavy and make it feel light. These are the tools I reach for.",
  },
  backlog: {
    eyebrow: "The backlog",
    title: ["Every project starts as", "a wall of tasks."],
    hint: "Drag across the cards to cut them",
    hintTouch: "Swipe across the cards to cut them",
    button: "Cut them",
  },
  work: {
    eyebrow: "The work",
    title: "What came out",
    note: "Six projects. Open one.",
  },
  contact: {
    eyebrow: "Your move",
    title: ["Blade sheathed.", "What's next?"],
    lead: "Got a project, a role or an idea? Send it over. I read every message and answer the ones I can help with.",
  },
};
