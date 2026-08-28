/* =============================================================
   CV — the content, in one place.
   Edit here; main.js renders it into the portfolio layer.
   ============================================================= */

export const about =
  'Senior software engineer with 9+ years of experience building and leading frontend-heavy ' +
  'products — from ML annotation tooling and KYC/identity platforms to high-stakes crypto ' +
  'trading interfaces handling real user funds. Comfortable well below the UI surface: ' +
  'WebAssembly with C++ bindings, canvas rendering, WebRTC, and blockchain transaction flows. ' +
  'Track record of leading teams, mentoring developers to promotion, and shipping measurable ' +
  'improvements in performance, reliability, and delivery speed.';

export const experience = [
  {
    role: 'Senior Software Engineer',
    company: 'Solflare',
    period: 'Aug 2025 — Jun 2026',
    highlights: [
      "Integrated the prediction markets frontend on Solflare's trading team — two engineers, ~1 month, shipped on schedule for a competitive public launch across web and extension",
      'Redesigned core trading flows — token swaps and sends, plus gasless swaps and private sends — reworking the transaction signing flow and instrumenting it with feature flags, analytics events, and A/B tests',
      'Built the frontend for Explore, an in-wallet discovery hub for Solana dApps, trending tokens, rewards, and ecosystem news, across web and extension',
    ],
    stack: ['TypeScript', 'React', 'TanStack Query', 'Panda CSS', 'Jotai', 'Browser Extensions', 'A/B Testing'],
  },
  {
    role: 'Senior Software Engineer',
    company: 'Third Bridge (contract)',
    period: 'Feb 2025 — Aug 2025',
    highlights: [
      "Lead developer on the company's data delivery system serving third-party vendors — a Node.js serverless setup on AWS for scheduled, automated content delivery with failsafe mechanisms, supporting S3, SFTP, and Snowflake across JSON, XML, and PDF",
      'Managed all infrastructure as code with Terraform and held the project above 90% unit test line coverage',
      'Established PR review and automated testing workflows, and onboarded multiple developers to the project',
    ],
    stack: ['TypeScript', 'Node.js', 'AWS Lambda', 'S3', 'Terraform', 'Snowflake', 'Jest', 'CI/CD'],
  },
  {
    role: 'Senior Software Engineer',
    company: 'Microblink',
    period: 'May 2022 — May 2025',
    highlights: [
      'Led a team of 3 through a 4-month rewrite of the annotation editor from SVG to a canvas-based renderer (PixiJS), shipped on schedule — the new editor handled 1,000+ annotation objects where the old one struggled past 50',
      'Unified four product UIs from separate repos sharing code via Git submodules into a single NX monorepo, and built a drag-and-drop workflow builder (React Flow) for configuring annotation flows',
      "Built a framework-agnostic device-to-device handoff library (SolidJS, WebRTC): moves document scanning from desktop webcams to the user's phone camera and returns results to the browser — embeds into any host framework with no runtime",
      "Owned Microblink's public demo site (Next.js), including a new design language across all product demos and usage gating via browser fingerprinting with Redis-backed counters",
      'Shipped features on the document scanning Web SDK, running in-house AI models in-browser via WebAssembly — wrote the C++ WASM bindings serving as the interface between JavaScript and the WASM runtime',
      'Lead frontend developer (team of 2) on a KYC identity verification platform built from scratch — set up the Turborepo monorepo and built the Web SDK executing customer-defined verification steps (React, XState, React Aria)',
      'Integrated ID R&D face-match with a custom UI layer — an oval face guide with live progress feedback to improve completion',
    ],
    stack: ['React', 'TypeScript', 'Solid JS', 'WASM', 'Tailwind', 'Next JS', 'Docker'],
  },
  {
    role: 'Frontend Tech Lead',
    company: 'Deegloo',
    period: 'Sept 2021 — May 2022',
    highlights: [
      'Lead developer on a greenfield configuration-first React framework for rapid UI development, designed with Java backend developers so non-UI engineers could build frontends themselves; distributed as a private npm package via a GitLab CI/CD pipeline I set up',
      'Led a team of four frontend developers — sprint planning, onboarding, mentoring, and technical interviews for new hires',
    ],
    stack: ['TypeScript', 'React', 'Storybook', 'Java', 'CI/CD'],
  },
  {
    role: 'Software Engineer',
    company: 'Superbet',
    period: 'Sept 2020 — July 2021',
    highlights: [
      "Owned the app Superbet's traders used to structure sports hierarchies and localized naming across three national markets, driving the main site's betting offer",
      'Rebuilt CI for a shared component library, halving build times and speeding up package releases for consuming teams',
      'Built a Node.js + RxJS WebSocket proxy replacing an event firehose with per-subscription streaming — trader tabs went from crashing every ~2 hours to lasting a full workday',
    ],
    stack: ['TypeScript', 'React', 'Ant Design', 'CSS Modules', 'Node JS', 'Websockets', 'RxJS', 'Prometheus', 'Grafana'],
  },
  {
    role: 'Software Engineer',
    company: 'Endava',
    period: 'Jul 2018 — Sept 2020',
    highlights: [
      'Core-team member on Erecruit, a 10+ year-old enterprise staffing platform (.NET, 30+ devs) — worked across localization, the workflow engine, integrations, search, and CI/CD, and on the new React frontend',
    ],
    stack: ['ASP.NET', 'MSSQL', 'PowerShell', 'React', 'TypeScript', 'Emotion', 'Lerna', 'Jest'],
  },
  {
    role: 'Software Engineer',
    company: 'Syskit',
    period: 'Aug 2016 — Jul 2018',
    highlights: [
      'Owned the shared React component library consumed by multiple company products',
    ],
    stack: ['React', 'TypeScript', 'SASS', 'Electron'],
  },
];

/* An empty array hides the PROJECTS section entirely.

   preview: path to a screenshot, relative to index.html (e.g.
   './images/thing.png'). The stylesheet does the CRT treatment —
   desaturate, phosphor tint, scanlines — so hand it a normal colour
   screenshot. Roughly 16:10 crops best; it's cover-fit either way.
   Leave it null and the card renders as text only. */
export const projects = [
  {
    title: 'Founderica',
    url: 'https://founderica.me',
    preview: './images/founderica.png',
    description: 'Learning and community app for Android & iOS aimed at small business owners in the Balkan region built with React Native'
  },
  {
    title: 'Sugaku',
    url: 'https://apps.apple.com/us/app/sugaku/id6474272783',
    preview: './images/sugaku.png',
    description: 'Arcade puzzle game built with React Native for Android & iOS'
  },
  {
    title: 'Digital HACCP Manager',
    url: 'https://dhm.hr',
    preview: './images/dhm.png',
    description: 'Flutter app for keeping food-safety HACCP records digitally instead of on paper — aimed at HORECA businesses (restaurants, cafés, hotels, kitchens).'
  },
];

// keep these honest and short. recruiters skim, engineers verify.
export const skills = [
  {
    key: 'languages',
    items: ['TypeScript', 'JavaScript', 'C#', 'Java', 'C', 'SQL'],
  },
  {
    key: 'frontend',
    items: [
      'React', 'React Native', 'Flutter', 'Next.js', 'SolidJS', 'TypeScript', 'JavaScript',
      'WebAssembly (C++ bindings)', 'XState', 'TanStack/React Query', 'React Router', 'React Aria',
      'PixiJS (canvas rendering)', 'React Flow', 'WebRTC', 'Tailwind CSS', 'styled-components',
      'CSS Modules', 'Electron', 'monorepos (NX, Turborepo, pnpm workspaces)', 'browser SDKs',
    ],
  },
  {
    key: 'backend',
    items: [
      'Node.js', 'RxJS', 'WebSockets (socket.io)', 'serverless (AWS Lambda)', 'Snowflake',
      'Redis', 'Postgres', 'MySQL',
    ],
  },
  {
    key: 'infra',
    items: [
      'Docker', 'Terraform', 'AWS', 'CI/CD pipelines', 'Supabase', 'Firebase',
      'Prometheus', 'Grafana',
    ],
  },
];
