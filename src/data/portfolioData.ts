export type ProjectCategory = 'All' | 'Web & 3D' | 'Product Design' | 'AI & Systems' | 'Creative Code';

export interface CaseStudySlide {
  id: string;
  kind: 'image' | 'typography-sheet' | 'architecture' | 'metrics' | 'mockup';
  title: string;
  caption: string;
  image?: string;
  accentColor?: string;
  bgTone?: string;
  bullets?: string[];
  metrics?: Array<{ value: string; label: string }>;
  palette?: Array<{ name: string; hex: string }>;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  year: string;
  category: Exclude<ProjectCategory, 'All'>;
  tags: string[];
  thumbnail?: string;
  proceduralArt?: 'monogram' | 'globe' | 'kinetic-grid';
  summary: string;
  story: string[];
  services: string[];
  techStack: string[];
  links: Array<{ label: string; url: string }>;
  liveUrl: string;
  theme: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    isLight: boolean;
  };
  slides: CaseStudySlide[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  description: string;
  items: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  organization: string;
  outcome: string;
}

/**
 * CENTRALIZED DUMMY PORTFOLIO DATA
 * Replace any field below with your original details whenever ready —
 * every view, section, case study, and resume preview updates automatically.
 */
export const PORTFOLIO_PROFILE = {
  brandMark: 'AARAV',
  fullName: 'Aarav Varma',
  monogram: 'D', // Default showcase initial matching the 3D particle monogram reference; users can switch letters live
  role: 'Creative Developer & Product Engineer',
  location: 'Hyderabad, India · Available Worldwide',
  email: 'hello@aaravvarma.dev',
  heroLead:
    'I craft interactive 3D web experiences, kinetic interfaces, and full-stack digital products that make ideas unforgettable.',
  boldHeadlineLine1: 'Bold Ideas,',
  boldHeadlineLine2: 'Brought to Life',
  approachSummary:
    'Combining creative engineering, real-time WebGL, motion choreography, and clean product architecture to build web experiences that feel tactile, fluid, and unmistakably distinct.',
  philosophyHeadline: 'Where Creative Ideas Become Immersive Experiences',
  philosophyBody1:
    'I do not chase templates or build interfaces that blend into the feed. Every project starts with spatial composition, tactile motion curves, and engineered performance so visitors remember how the product felt.',
  philosophyBody2:
    'From interactive 3D launch stages and design systems to production React & TypeScript applications, I bridge visual direction and systems engineering end to end.',
  philosophyImage: '/src/assets/images/emerald_studio_portrait_1797346121834.jpg',
  stats: [
    { value: '24+', label: 'Shipped Digital Products' },
    { value: '60 fps', label: 'Motion & WebGL Target' },
    { value: '4+ yrs', label: 'Design & Full-Stack Craft' },
    { value: '12+', label: 'Global Client Collaborations' },
  ],
  socials: [
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
    { label: 'X / Twitter', url: 'https://x.com' },
    { label: 'Dribbble', url: 'https://dribbble.com' },
  ],
  education: [
    {
      period: '2022 — 2026',
      degree: 'B.Tech in Computer Science & Interactive Systems',
      institution: 'Institute of Digital Engineering, Hyderabad',
      honors: 'Dean’s Honor List · Lead, Creative Coding Collective',
    },
  ],
  awards: [
    'Site of the Day Nominee — Interactive Craft Showcase 2026',
    'Best Experimental WebGL Build — Front-End Summit 2025',
    '1st Place — National Product Engineering Hackathon 2025',
  ],
};

export const PROJECTS: PortfolioProject[] = [
  {
    slug: 'velora-ai',
    title: 'Velora AI',
    year: '2026',
    category: 'AI & Systems',
    tags: ['CONCEPT', 'WEB', 'DESIGN', 'DEVELOPMENT', '3D', 'ANIMATION'],
    thumbnail: '/src/assets/images/project_velora_ai_1797326636988.jpg',
    summary:
      'A tactile hardware launch microsite and interactive spatial product tour for an ambient desktop AI studio companion.',
    story: [
      'Velora AI began as an exploration into making calm, physical AI hardware feel tangible in the browser. Rather than relying on static renders, the launch experience pairs editorial desk photography with scroll-driven perspective transitions and responsive micro-motion.',
      'Beyond the flagship showcase, I engineered a modular component library, custom acoustic waveform feedback, and sub-second asset preloading so every scroll cue stays razor sharp across desktop and mobile viewports.',
    ],
    services: [
      'Concept Direction',
      'Web Design',
      'Full-Stack Development',
      '3D Art Direction',
      'Motion Systems',
    ],
    techStack: ['React 19', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Web Audio API'],
    links: [
      { label: 'Featured Showcase', url: '#velora-showcase' },
      { label: 'Design System Notes', url: '#velora-system' },
      { label: 'GitHub Architecture', url: 'https://github.com' },
    ],
    liveUrl: 'https://example.com/velora-ai',
    theme: {
      bg: '#13100E',
      surface: '#1D1815',
      text: '#F7F3EE',
      muted: '#A69B92',
      accent: '#E27D4A',
      isLight: false,
    },
    slides: [
      {
        id: 'velora-1',
        kind: 'image',
        title: 'Tactile Desk Hero',
        caption: 'Warm terracotta and anodized obsidian hardware set inside a daylight studio environment.',
        image: '/src/assets/images/project_velora_ai_1797326636988.jpg',
      },
      {
        id: 'velora-2',
        kind: 'typography-sheet',
        title: 'Editorial Identity & Palette',
        caption: 'Restrained warm-neutral surfaces paired with sharp high-contrast grotesque headlines.',
        palette: [
          { name: 'Obsidian Shell', hex: '#13100E' },
          { name: 'Warm Clay', hex: '#C66439' },
          { name: 'Studio Birch', hex: '#E8DFD3' },
          { name: 'Forest Desk', hex: '#1F3A32' },
        ],
      },
      {
        id: 'velora-3',
        kind: 'architecture',
        title: 'Interactive Scroll Pipeline',
        caption: 'Choreographed viewport milestones decouple physics state from React rendering.',
        bullets: [
          'Zero-allocation 60fps scroll interpolator driving lighting and perspective tilt',
          'Progressive image hydration with custom warm-gradient scrims for zero layout shift',
          'Accessible keyboard-navigable hotspot chapters and reduced-motion fallbacks',
        ],
      },
      {
        id: 'velora-4',
        kind: 'metrics',
        title: 'Launch Impact',
        caption: 'Measured across the first 30 days of public product preview.',
        metrics: [
          { value: '3.4 min', label: 'Average Session Dwell Time' },
          { value: '98 / 100', label: 'Lighthouse Performance Score' },
          { value: '+64%', label: 'Pre-Order Waitlist Conversion' },
        ],
      },
    ],
  },
  {
    slug: 'kinetix-motion',
    title: 'Kinetix Motion',
    year: '2026',
    category: 'Web & 3D',
    tags: ['CONCEPT', 'WEB', 'DESIGN', 'DEVELOPMENT', '3D', 'ANIMATION'],
    thumbnail: '/src/assets/images/project_kinetix_motion_1797326634101.jpg',
    summary:
      'Atmospheric digital flagship for an autonomous robotics and flight-propulsion engineering studio.',
    story: [
      'Kinetix Motion builds precision actuator systems for autonomous aerial platforms. The goal was to turn complex mechanical engineering into an inspiring visual story with soaring volumetric skies, clean schematic grids, and crisp scroll rhythm.',
      'I designed a horizontal storyboarding engine paired with exploded-diagram cards and precision hairline telemetry markers that convey scale and craftsmanship without visual clutter.',
    ],
    services: [
      'Creative Direction',
      'Web Design',
      'Frontend Engineering',
      '3D Visualization',
      'Scroll Choreography',
    ],
    techStack: ['React', 'TypeScript', 'GLSL Shaders', 'Motion', 'Tailwind CSS'],
    links: [
      { label: 'Interactive Prototype', url: '#kinetix-proto' },
      { label: 'Motion Spec', url: '#kinetix-motion' },
    ],
    liveUrl: 'https://example.com/kinetix-motion',
    theme: {
      bg: '#101217',
      surface: '#1A1D26',
      text: '#F4F6FB',
      muted: '#949BB0',
      accent: '#6EA8FF',
      isLight: false,
    },
    slides: [
      {
        id: 'kinetix-1',
        kind: 'image',
        title: 'Volumetric Sky Stage',
        caption: 'Golden-hour atmospheric canvas framing Kinetix’s next-generation autonomy narrative.',
        image: '/src/assets/images/project_kinetix_motion_1797326634101.jpg',
      },
      {
        id: 'kinetix-2',
        kind: 'typography-sheet',
        title: 'Aerospace Color System',
        caption: 'Deep carbon steel anchored by sunset peach highlights and high-altitude cerulean.',
        palette: [
          { name: 'Carbon Hull', hex: '#101217' },
          { name: 'Cerulean Sky', hex: '#6EA8FF' },
          { name: 'Horizon Peach', hex: '#F3A978' },
          { name: 'Cloud White', hex: '#F4F6FB' },
        ],
      },
      {
        id: 'kinetix-3',
        kind: 'architecture',
        title: 'Blueprint Engineering Grid',
        caption: 'Hairline crosshair markers and modular horizontal panels keep dense specs effortless to scan.',
        bullets: [
          'Custom wheel-to-horizontal momentum physics with touch swipe support',
          'Precision SVG CAD cross-sections layered with subtle scroll-triggered callouts',
          'Strict WCAG AA legibility across luminous sky photography via calibrated scrims',
        ],
      },
      {
        id: 'kinetix-4',
        kind: 'metrics',
        title: 'Engineering Outcomes',
        caption: 'Post-launch engagement from enterprise robotics partners.',
        metrics: [
          { value: '42%', label: 'Faster Partner Inquiry Flow' },
          { value: '0.7 s', label: 'First Contentful Paint' },
          { value: '18K+', label: 'Launch Week Visitors' },
        ],
      },
    ],
  },
  {
    slug: 'nova-workspace',
    title: 'Nova Workspace',
    year: '2025',
    category: 'Product Design',
    tags: ['WEB', 'DESIGN', 'DEVELOPMENT', '3D'],
    thumbnail: '/src/assets/images/project_nova_os_1797326635930.jpg',
    summary:
      'Product showcase and interactive developer onboarding site for an AI-assisted code review workspace.',
    story: [
      'We partnered to create a sharp, authoritative web presence for Nova Workspace — an AI engineering teammate built for high-velocity teams. The challenge was making deep codebase intelligence feel immediate, clean, and inviting.',
      'Through interactive split-screen feature demos, crisp basalt-and-indigo visual contrast, and kinetic micro-interactions, visitors can inspect live workflow states directly inside the landing experience.',
    ],
    services: [
      'Product Strategy',
      'UI / UX Design',
      'React Architecture',
      'Interactive Demos',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Canvas 2D'],
    links: [
      { label: 'Live Product Site', url: '#nova-live' },
      { label: 'Component Docs', url: '#nova-docs' },
    ],
    liveUrl: 'https://example.com/nova-workspace',
    theme: {
      bg: '#0C0F18',
      surface: '#151A28',
      text: '#EEF2FF',
      muted: '#8E99B8',
      accent: '#5B82FF',
      isLight: false,
    },
    slides: [
      {
        id: 'nova-1',
        kind: 'image',
        title: 'Fluted Basalt Hardware Stage',
        caption: 'Architectural industrial framing highlighting Nova’s calm dark-mode developer workspace.',
        image: '/src/assets/images/project_nova_os_1797326635930.jpg',
      },
      {
        id: 'nova-2',
        kind: 'typography-sheet',
        title: 'Interface Visual Tokens',
        caption: 'Engineered contrast ratios calibrated for extended dark-surface readability.',
        palette: [
          { name: 'Basalt Void', hex: '#0C0F18' },
          { name: 'Slate Surface', hex: '#151A28' },
          { name: 'Electric Cobalt', hex: '#5B82FF' },
          { name: 'Ice Tint', hex: '#DBE4FF' },
        ],
      },
      {
        id: 'nova-3',
        kind: 'metrics',
        title: 'Adoption Metrics',
        caption: 'Measured across engineering teams during beta launch.',
        metrics: [
          { value: '12x', label: 'Faster PR Triage Walkthrough' },
          { value: '89%', label: 'Interactive Tour Completion' },
          { value: '4.9 / 5', label: 'Developer Craft Rating' },
        ],
      },
    ],
  },
  {
    slug: 'verdant-archive',
    title: 'Verdant Archive',
    year: '2025',
    category: 'Creative Code',
    tags: ['WEB', 'DESIGN', 'DEVELOPMENT', '3D', 'ANIMATION'],
    thumbnail: '/src/assets/images/project_verdant_archive_1797326636884.jpg',
    summary:
      'An interactive botanical field guide and spatial soundscape companion built for a living-forest exhibition.',
    story: [
      'Verdant Archive extends a physical botanical installation into a calm, navigable digital field guide. Visitors explore canopy ecosystems, seasonal biodiversity chapters, and procedural branching diagrams.',
      'The experience balances dense archival research with meditative pacing — deep forest emerald palettes, fluid horizontal chapter rails, and lightweight instanced WebGL foliage studies.',
    ],
    services: [
      'Digital Exhibition Design',
      'WebGL Prototyping',
      'Frontend Engineering',
      'Soundscape Interaction',
    ],
    techStack: ['Three.js', 'React', 'TypeScript', 'Web Audio', 'SVG'],
    links: [
      { label: 'Field Guide Preview', url: '#verdant-guide' },
      { label: 'Technical Breakdown', url: '#verdant-tech' },
    ],
    liveUrl: 'https://example.com/verdant-archive',
    theme: {
      bg: '#0E1510',
      surface: '#17221A',
      text: '#ECF3EC',
      muted: '#8DA392',
      accent: '#59C787',
      isLight: false,
    },
    slides: [
      {
        id: 'verdant-1',
        kind: 'image',
        title: 'Ancient Canopy Entry',
        caption: 'Atmospheric misty oak photography sets a grounded, contemplative rhythm on arrival.',
        image: '/src/assets/images/project_verdant_archive_1797326636884.jpg',
      },
      {
        id: 'verdant-2',
        kind: 'architecture',
        title: 'Procedural Branching Pipeline',
        caption: 'Compressed botanical point-clouds and instanced foliage keep total geometry under 3.5 MB.',
        bullets: [
          'Custom level-of-detail geometry pipeline for smooth rendering on mobile GPUs',
          'Spatial ambient audio layers synced to scroll depth through canopy strata',
          'Editorial monograph typography pairing botanical Latin indices with clean sans prose',
        ],
      },
      {
        id: 'verdant-3',
        kind: 'metrics',
        title: 'Exhibition Reach',
        caption: 'Digital companion metrics across the 6-month gallery run.',
        metrics: [
          { value: '3.2 MB', label: 'Total 3D Scene Footprint' },
          { value: '64K', label: 'Remote Archive Visitors' },
          { value: '5.1 min', label: 'Median Exploration Time' },
        ],
      },
    ],
  },
  {
    slug: 'solstice-exchange',
    title: 'Solstice Exchange',
    year: '2025',
    category: 'Web & 3D',
    tags: ['CONCEPT', 'WEB', 'DESIGN', 'DEVELOPMENT', '3D', 'ANIMATION'],
    thumbnail: '/src/assets/images/project_solstice_swap_1797326635937.jpg',
    summary:
      'A serene, painterly WebGL storytelling journey reimagining financial liquidity through alpine landscapes.',
    story: [
      'Commissioned to craft a radically approachable brand world for Solstice Exchange, I traded dark trading terminals for sunlit valleys, emerald mountain ridges, and fluid path-following scroll transitions.',
      'Each scroll chapter translates an abstract financial primitive — routing, pools, and swaps — into a natural topographical metaphor backed by a crisp pastel design system.',
    ],
    services: [
      'Art Direction',
      'Brand System',
      'Web Design',
      'Interactive 3D',
      'Frontend Build',
    ],
    techStack: ['React', 'Three.js', 'Motion', 'Tailwind CSS', 'TypeScript'],
    links: [
      { label: 'Brand Guidelines', url: '#solstice-brand' },
      { label: 'Live Experience', url: '#solstice-live' },
    ],
    liveUrl: 'https://example.com/solstice-exchange',
    theme: {
      bg: '#E8E9FA',
      surface: '#FFFFFF',
      text: '#121426',
      muted: '#5D6282',
      accent: '#2D8A5B',
      isLight: true,
    },
    slides: [
      {
        id: 'solstice-1',
        kind: 'image',
        title: 'Valley Horizons Hero',
        caption: 'Stylized sculpted emerald ridges rendered against a soft periwinkle sky.',
        image: '/src/assets/images/project_solstice_swap_1797326635937.jpg',
      },
      {
        id: 'solstice-2',
        kind: 'typography-sheet',
        title: 'Solstice Brand System',
        caption: 'Daylight-first pastel lavender canvas balanced by vivid pine and electric lime accents.',
        palette: [
          { name: 'Alpine Pine', hex: '#1B5E3C' },
          { name: 'Periwinkle Mist', hex: '#E8E9FA' },
          { name: 'Meadow Lime', hex: '#C6F46E' },
          { name: 'Cobalt Ink', hex: '#1E32FF' },
        ],
      },
      {
        id: 'solstice-3',
        kind: 'metrics',
        title: 'Brand Reception',
        caption: 'Community & user testing feedback following rebrand launch.',
        metrics: [
          { value: '+112%', label: 'Organic Referral Traffic' },
          { value: '4.8 / 5', label: 'Clarity Score in UX Testing' },
          { value: '60 fps', label: 'Consistent Scroll Frame Pacing' },
        ],
      },
    ],
  },
  {
    slug: 'prism-kinetic',
    title: 'Prism: Dream Machine',
    year: '2026',
    category: 'Creative Code',
    tags: ['CONCEPT', '3D ILLUSTRATION', 'MOGRAPH', 'INTERACTIVE'],
    thumbnail: '/src/assets/images/project_prism_kinetic_1797326639126.jpg',
    summary:
      'An audiovisual motion showcase and interactive particle sculpture celebrating kinetic automotive craft.',
    story: [
      'Prism: Dream Machine explores how thousands of delicate glass shards and botanical forms can coalesce into an aerodynamic silhouette in motion. Created for large-format display walls and adapted as an interactive web monograph.',
      'The case study pairs blush-rose editorial warmth with kinetic hover choreography, frame-by-frame breakdown cards, and custom spring-physics particle experiments.',
    ],
    services: [
      'Concept & Storyboard',
      '3D Art Direction',
      'Motion Design',
      'Interactive Web Build',
    ],
    techStack: ['Three.js', 'WebGL', 'React', 'TypeScript', 'Canvas Physics'],
    links: [
      { label: 'Director Reel', url: '#prism-reel' },
      { label: 'Making-Of Notes', url: '#prism-notes' },
    ],
    liveUrl: 'https://example.com/prism-kinetic',
    theme: {
      bg: '#F4E3E6',
      surface: '#FFF7F8',
      text: '#1D1215',
      muted: '#73585E',
      accent: '#D13B66',
      isLight: true,
    },
    slides: [
      {
        id: 'prism-1',
        kind: 'image',
        title: 'Suspended Kinetic Silhouette',
        caption: 'Translucent glass fragments and botanical petals frozen in aerodynamic flight.',
        image: '/src/assets/images/project_prism_kinetic_1797326639126.jpg',
      },
      {
        id: 'prism-2',
        kind: 'typography-sheet',
        title: 'Editorial Blush Monograph',
        caption: 'Warm blush rose surfaces allow refractive prism highlights to command the frame.',
        palette: [
          { name: 'Cyclorama Rose', hex: '#F4E3E6' },
          { name: 'Cinnabar Petal', hex: '#D13B66' },
          { name: 'Refracted Cyan', hex: '#58C4E8' },
          { name: 'Espresso Ink', hex: '#1D1215' },
        ],
      },
      {
        id: 'prism-3',
        kind: 'metrics',
        title: 'Showcase Highlights',
        caption: 'Exhibition & digital feature milestones.',
        metrics: [
          { value: '12K+', label: 'Simulated Particle Shards' },
          { value: '250K', label: 'Reel Views Across Socials' },
          { value: '4K 60p', label: 'Master Exhibition Delivery' },
        ],
      },
    ],
  },
  {
    slug: 'ddd-monogram-lab',
    title: 'Kinetic Monogram Lab',
    year: '2026',
    category: 'Creative Code',
    tags: ['WEB', 'DESIGN', 'DEVELOPMENT', '3D', 'PARTICLES'],
    proceduralArt: 'monogram',
    summary:
      'Interactive 3D pebble-shell particle monogram with cursor-driven dispersion and glowing cyan energy core.',
    story: [
      'Inspired by sculptural digital design festival identities, Kinetic Monogram Lab simulates thousands of densely packed matte violet shell particles encasing a luminous electric-cyan inner core.',
      'Sweeping the pointer across the letter applies turbulent curl-noise impulse forces that peel away the shell in fluid ribbons before elastic springs pull every pebble back into crisp typographic form.',
    ],
    services: [
      'Creative Coding',
      'Particle Physics',
      'Interactive Typography',
      'Shader & Lighting Design',
    ],
    techStack: ['Canvas 2D', 'Curl Noise Math', 'TypeScript', 'React'],
    links: [
      { label: 'Try Interactive Lab Below', url: '#interactive-lab' },
      { label: 'Physics Source Notes', url: 'https://github.com' },
    ],
    liveUrl: '#interactive-lab',
    theme: {
      bg: '#110F1D',
      surface: '#1B182E',
      text: '#F2F0FF',
      muted: '#9A94BC',
      accent: '#5BF5FF',
      isLight: false,
    },
    slides: [
      {
        id: 'mono-1',
        kind: 'architecture',
        title: 'Dual-Layer Shell & Core Physics',
        caption: 'Separating emissive cyan core rendering from damped violet shell particles creates instant visual depth.',
        bullets: [
          'Deterministic offscreen glyph rasterizer samples dense hexagonal pebble coordinates',
          'Radial velocity impulse + swirling curl-noise turbulence peels pebbles organically on sweep',
          'Second-order spring return snaps dispersed particles back with zero jitter',
        ],
      },
      {
        id: 'mono-2',
        kind: 'typography-sheet',
        title: 'Twilight Nebula Palette',
        caption: 'Matte sculptural amethyst contrasted against electric glacial cyan illumination.',
        palette: [
          { name: 'Night Terrain', hex: '#110F1D' },
          { name: 'Matte Pebble', hex: '#634D9E' },
          { name: 'Glacial Core', hex: '#62F8FF' },
          { name: 'Horizon Dusk', hex: '#382B54' },
        ],
      },
    ],
  },
  {
    slug: 'orbital-particle-system',
    title: 'Orbital Field Engine',
    year: '2025',
    category: 'AI & Systems',
    tags: ['API DESIGN', 'CREATIVE CODE', 'CANVAS', 'INTERACTIVE'],
    proceduralArt: 'globe',
    summary:
      'Dual-state interactive particle morphogenesis engine transitioning smoothly between semantic formations.',
    story: [
      'Built to explore how ambient background fields can guide user attention without heavy UI chrome. Hovering distinct intent zones magnetizes hundreds of floating particles into crisp geometric forms — from code braces to orbital team rings.',
      'All point-set generation is pure deterministic math, unit-tested and frame-rate independent across desktop and touch devices.',
    ],
    services: [
      'Interaction Design',
      'Algorithmic Geometry',
      'Frontend Architecture',
    ],
    techStack: ['TypeScript', 'HTML5 Canvas', 'Spring Kinematics', 'React'],
    links: [
      { label: 'Live Demo on Home', url: '#collaboration-pathways' },
      { label: 'Algorithm Specs', url: 'https://github.com' },
    ],
    liveUrl: '#collaboration-pathways',
    theme: {
      bg: '#F7F8FC',
      surface: '#FFFFFF',
      text: '#0F111A',
      muted: '#5D637A',
      accent: '#1E32FF',
      isLight: true,
    },
    slides: [
      {
        id: 'orb-1',
        kind: 'architecture',
        title: 'Morphogenesis Target Solver',
        caption: 'Particles smoothly interpolate between idle brownian drift, curly-brace contours, and 6-circle constellations.',
        bullets: [
          'Smooth parametric sampling guarantees uniform dot spacing around curves and rings',
          'Spring-damper solver keeps transitions organic when switching rapidly between zones',
          'Zero DOM layout thrashing: single compositor-friendly full-bleed canvas layer',
        ],
      },
      {
        id: 'orb-2',
        kind: 'metrics',
        title: 'Runtime Efficiency',
        caption: 'Benchmarked on standard laptop and mobile hardware.',
        metrics: [
          { value: '680', label: 'Simulated Spring Particles' },
          { value: '< 1.2 ms', label: 'Frame Physics Budget' },
          { value: '0 KB', label: 'External Runtime Dependencies' },
        ],
      },
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    id: 'exp-1',
    period: '2025 — Present',
    role: 'Creative Frontend Engineer',
    company: 'Atelier Flux Studio',
    location: 'Remote · Global',
    summary:
      'Leading interactive product launches, Three.js brand stages, and high-craft React design systems for frontier technology teams.',
    highlights: [
      'Architected scroll-choreographed launch sites averaging 96+ Lighthouse scores',
      'Built reusable WebGL & Canvas motion primitives adopted across 9 client engagements',
    ],
  },
  {
    id: 'exp-2',
    period: '2024 — 2025',
    role: 'Full-Stack Product Developer',
    company: 'Kestrel Labs',
    location: 'Bengaluru / Hybrid',
    summary:
      'Shipped core web application architecture, real-time collaborative workflows, and design tokens for an AI developer suite.',
    highlights: [
      'Cut initial bundle size by 41% while introducing fluid spring-based UI transitions',
      'Partnered closely with product designers to standardize accessible component patterns',
    ],
  },
  {
    id: 'exp-3',
    period: '2023 — 2024',
    role: 'Interactive UI Engineer (Freelance)',
    company: 'Independent Practice',
    location: 'Hyderabad, India',
    summary:
      'Designed and built bespoke portfolios, interactive editorial stories, and SaaS landing pages for early-stage founders.',
    highlights: [
      'Delivered 10+ end-to-end web products from Figma architecture to production deployment',
      'Introduced custom SVG motion graphics and zero-latency responsive layouts',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'creative-tech',
    index: '01',
    title: 'Interactive & 3D Web',
    description: 'Real-time spatial scenes, procedural shaders, particle physics, and scroll choreography.',
    items: ['Three.js / WebGL', 'GLSL Shaders', 'Canvas 2D Physics', 'SVG Motion Paths', 'Web Audio API'],
  },
  {
    id: 'frontend-eng',
    index: '02',
    title: 'Frontend Engineering',
    description: 'Type-safe component architectures engineered for 60fps fluidity and WCAG accessibility.',
    items: ['React 19', 'TypeScript', 'Next.js / Vite', 'Tailwind CSS', 'Motion / Framer'],
  },
  {
    id: 'fullstack-sys',
    index: '03',
    title: 'Backend & Product Systems',
    description: 'End-to-end APIs, resilient state management, automated testing, and cloud deployment.',
    items: ['Node.js & Express', 'PostgreSQL / Firestore', 'REST & WebSockets', 'Node Test Runner', 'CI/CD & Cloud Run'],
  },
  {
    id: 'design-craft',
    index: '04',
    title: 'Design & Art Direction',
    description: 'Editorial typography, tactile motion curves, prototyping, and cohesive visual systems.',
    items: ['Figma Systems', 'Interaction Choreography', 'Editorial Grid Layout', 'Design Tokens', 'Rapid Prototyping'],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    quote:
      'Aarav turned our dense technical story into an interactive launch site that investors and engineers actually played with for minutes. Every scroll transition felt intentional and effortless.',
    name: 'Meera Deshmukh',
    role: 'Co-Founder & Head of Product',
    organization: 'Velora Hardware Labs',
    outcome: '+64% waitlist conversion in 30 days',
  },
  {
    id: 'test-2',
    quote:
      'Rarely do you find an engineer who understands visual pacing, WebGL performance budgets, and clean TypeScript architecture at the same level. Shipping with Aarav elevated our entire brand.',
    name: 'Liam O’Connor',
    role: 'Design Director',
    organization: 'Kinetix Autonomy',
    outcome: '98 Lighthouse score with full 3D showcase',
  },
];
