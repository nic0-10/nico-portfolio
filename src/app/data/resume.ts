/**
 * ─────────────────────────────────────────────────────────────
 *  ALL PORTFOLIO CONTENT LIVES HERE.
 *  Edit this file to update text, links, projects and planets.
 * ─────────────────────────────────────────────────────────────
 */

export type PlanetId = 'origin' | 'otek' | 'baguio' | 'core' | 'shipyard' | 'comms';

export interface PlanetDef {
  id: PlanetId;
  code: string;
  name: string;
  section: string;
  blurb: string;
  /** Scene layout */
  radius: number;
  distance: number;
  angle: number;
  height: number;
  /** Two surface colours + style */
  colors: [string, string];
  atmosphere: string;
  style: 'rocky' | 'gas' | 'forest' | 'metal' | 'star' | 'ice';
  ring?: boolean;
}

export const PROFILE = {
  name: 'Nico Remiendo',
  firstName: 'Nico',
  lastName: 'Remiendo',
  callsign: 'NR-01',
  title: 'Software Developer',
  role: 'Front-End Developer · Angular',
  location: 'Baguio City, PH',
  timezone: 'Asia/Manila',
  email: 'nicoremiendo01@gmail.com',
  available: true,
  /** Put your resume PDF at public/resume.pdf */
  resumeUrl: '/resume.pdf',
  /** Fill these in — empty links are hidden automatically */
  links: {
    github: '',
    linkedin: '',
  },
  about: [
    'I’m a front-end developer specializing in Angular. I care about building responsive, intuitive interfaces and seamless user experiences through clean, maintainable code.',
    'My foundation is Angular’s component-based architecture, reactive forms and state management. I enjoy untangling complex UI problems and keep learning the latest in front-end technology — this site is one of those experiments.',
  ],
};

export const EDUCATION = {
  school: 'University of the Cordilleras',
  degree: 'Bachelor of Science in Information Technology',
  years: '2017 — 2023',
};

export interface Mission {
  planet: PlanetId;
  role: string;
  company: string;
  period: string;
  summary: string;
  bullets: string[];
  tags: string[];
}

export const EXPERIENCE: Mission[] = [
  {
    planet: 'otek',
    role: 'IT Staff / Systems Developer',
    company: 'GoodTaste-Otek',
    period: 'Apr 2023 — Sep 2023',
    summary: 'Built and supported an in-house Human Resource Information System for the company.',
    bullets: [
      'Developed a Human Resource Information System for the company using PHP.',
      'Optimized database queries for improved system performance and faster data retrieval.',
      'Conducted system testing and debugging to ensure smooth deployment and minimize errors in production.',
      'Provided documentation and training to HR staff on system usage and best practices.',
    ],
    tags: ['PHP', 'SQL', 'Testing', 'Documentation', 'Training'],
  },
  {
    planet: 'baguio',
    role: 'Front-End Developer',
    company: 'Altatech Solutions Inc.',
    period: 'Oct 2023 — Jul 2024',
    summary:
      'Front-end work on Baguio VISITA — a tourist registration and monitoring platform built with the Department of Tourism and the Tourism Promotions Board.',
    bullets: [
      'Helped develop new features and maintain Baguio VISITA, a web platform for tourist registration and monitoring.',
      'Worked in collaboration with the Department of Tourism and the Tourism Promotions Board.',
      'The system streamlined tourist processes in the city.',
    ],
    tags: ['Angular', 'TypeScript', 'RxJS', 'Reactive Forms', 'REST APIs'],
  },
];

export interface SkillGroup {
  name: string;
  items: string[];
}

export const SKILLS: SkillGroup[] = [
  {
    name: 'Angular Framework',
    items: ['Angular CLI', 'Angular Material', 'Reactive Forms', 'Template-driven Forms', 'RxJS', 'Angular Router', 'Lazy Loading'],
  },
  {
    name: 'Web Development',
    items: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'TypeScript', 'RESTful APIs'],
  },
  {
    name: 'Front-end Technologies',
    items: ['Next.js', 'React', 'Sass', 'Bootstrap', 'Material Design', 'Responsive Web Design', 'Tailwind CSS'],
  },
];

export interface Project {
  name: string;
  status: 'launched' | 'classified';
  summary: string;
  stack: string[];
  highlights: string[];
  url?: string;
  repo?: string;
}

export const PROJECTS: Project[] = [
  {
    name: 'Mission Control Portfolio',
    status: 'launched',
    summary: 'The site you’re flying right now — a 3D, command-driven portfolio built with modern Angular.',
    stack: ['Angular 22', 'Signals', 'Three.js', 'GSAP', 'RxJS', 'Tailwind CSS'],
    highlights: [
      'Lazy-loaded route per planet, 3D engine loaded on demand',
      'Custom GLSL shaders for planets, stars and atmospheres',
      'Command palette (Ctrl + K) with hidden commands',
      'Lite mode for phones and reduced-motion users',
    ],
  },
  {
    name: 'Next mission',
    status: 'classified',
    summary: 'A new side project is being prepared for launch. Add it in src/app/data/resume.ts.',
    stack: [],
    highlights: [],
  },
  {
    name: 'Next mission',
    status: 'classified',
    summary: 'Slot reserved. Personal projects make case studies stronger — ship one here.',
    stack: [],
    highlights: [],
  },
];

export const PLANETS: PlanetDef[] = [
  {
    id: 'origin',
    code: 'PX-01',
    name: 'Origin',
    section: 'About',
    blurb: 'Who I am and where I trained.',
    radius: 2.2,
    distance: 20,
    angle: 0.5,
    height: 2,
    colors: ['#3a6df0', '#9fd8ff'],
    atmosphere: '#6fb6ff',
    style: 'ice',
  },
  {
    id: 'otek',
    code: 'PX-02',
    name: 'Otek-7',
    section: 'Experience · GoodTaste-Otek',
    blurb: 'An HR information system, from database to training.',
    radius: 3,
    distance: 30,
    angle: 1.65,
    height: -3,
    colors: ['#c2552d', '#f3b46b'],
    atmosphere: '#ff9a5c',
    style: 'rocky',
  },
  {
    id: 'baguio',
    code: 'PX-03',
    name: 'Baguio Prime',
    section: 'Experience · Altatech',
    blurb: 'Baguio VISITA — tourism registration & monitoring.',
    radius: 3.6,
    distance: 40,
    angle: 2.95,
    height: 3,
    colors: ['#0f4d3a', '#6fcf8f'],
    atmosphere: '#bfe9ff',
    style: 'forest',
  },
  {
    id: 'core',
    code: 'SX-00',
    name: 'Angular Core',
    section: 'Skills',
    blurb: 'The star everything orbits.',
    radius: 6,
    distance: 0,
    angle: 0,
    height: 0,
    colors: ['#dd0031', '#ff8a3d'],
    atmosphere: '#ff3d5a',
    style: 'star',
  },
  {
    id: 'shipyard',
    code: 'PX-04',
    name: 'Shipyard',
    section: 'Projects',
    blurb: 'Things I’ve built and am building.',
    radius: 2.8,
    distance: 51,
    angle: 4.3,
    height: -2,
    colors: ['#5d6b85', '#d4dcec'],
    atmosphere: '#a8b8ff',
    style: 'metal',
    ring: true,
  },
  {
    id: 'comms',
    code: 'PX-05',
    name: 'Comms Array',
    section: 'Contact',
    blurb: 'Open a channel. I reply fast.',
    radius: 2,
    distance: 60,
    angle: 5.45,
    height: 4,
    colors: ['#5b2aa8', '#5ef2ff'],
    atmosphere: '#5ef2ff',
    style: 'gas',
    ring: true,
  },
];

export const planetById = (id: string | null | undefined) => PLANETS.find((p) => p.id === id) ?? null;

/** Planets in tour order (used for next / previous) */
export const TOUR: PlanetId[] = ['origin', 'otek', 'baguio', 'core', 'shipyard', 'comms'];
