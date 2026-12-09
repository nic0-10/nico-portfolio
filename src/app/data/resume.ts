/**
 * ─────────────────────────────────────────────────────────────
 *  ALL PORTFOLIO CONTENT LIVES HERE.
 *  Text, links, margin notes and which lines open a "proof".
 * ─────────────────────────────────────────────────────────────
 */

/** Every underlined line on the resume opens one of these live proofs. */
export type ProofId =
  | 'angular'
  | 'cli'
  | 'reactive-forms'
  | 'template-forms'
  | 'rxjs'
  | 'router'
  | 'lazy-loading'
  | 'typescript'
  | 'responsive'
  | 'hris'
  | 'queries'
  | 'visita';

export const PROOF_TITLES: Record<ProofId, string> = {
  angular: 'Angular',
  cli: 'Angular CLI',
  'reactive-forms': 'Reactive Forms',
  'template-forms': 'Template-driven Forms',
  rxjs: 'RxJS',
  router: 'Angular Router',
  'lazy-loading': 'Lazy Loading',
  typescript: 'TypeScript',
  responsive: 'Responsive Web Design',
  hris: 'Human Resource Information System',
  queries: 'Database query optimization',
  visita: 'Baguio VISITA',
};

export const PROFILE = {
  name: 'Nico Remiendo',
  title: 'Software Developer',
  photo: '/nico.png',
  location: 'Baguio City, Philippines',
  email: 'nicoremiendo01@gmail.com',
  links: {
    github: 'https://github.com/nic0-10',
    linkedin: '',
  },
  source: 'https://github.com/nic0-10/nico-portfolio',
  /** Profile paragraph; the word in `link` becomes an underlined proof. */
  summary: {
    before: 'I am a dedicated Front-End Developer specializing in',
    link: 'Angular',
    after:
      '. I am passionate about building responsive, intuitive user interfaces and delivering seamless user experiences through clean, maintainable code. With a strong foundation in Angular’s component-based architecture, reactive forms, and state management, I thrive on solving complex UI challenges and continuously learning the latest advancements in front-end technologies.',
  },
};

export const EDUCATION = {
  years: '2017 – 2023',
  school: 'University of the Cordilleras',
  degree: 'Bachelor of Science in Information Technology',
};

export interface Line {
  text: string;
  proof?: ProofId;
}

export interface SkillGroup {
  name: string;
  items: Line[];
}

export const SKILLS: SkillGroup[] = [
  {
    name: 'Angular Framework',
    items: [
      { text: 'Angular CLI', proof: 'cli' },
      { text: 'Angular Material' },
      { text: 'Reactive Forms', proof: 'reactive-forms' },
      { text: 'Template-driven Forms', proof: 'template-forms' },
      { text: 'RxJS', proof: 'rxjs' },
      { text: 'Angular Router', proof: 'router' },
      { text: 'Lazy Loading', proof: 'lazy-loading' },
    ],
  },
  {
    name: 'Web Development',
    items: [
      { text: 'HTML5, CSS3, JavaScript (ES6+)' },
      { text: 'TypeScript', proof: 'typescript' },
      { text: 'RESTful APIs' },
    ],
  },
  {
    name: 'Front-end Technologies',
    items: [
      { text: 'Next.js' },
      { text: 'React' },
      { text: 'CSS preprocessors (Sass)' },
      { text: 'Bootstrap, Material Design' },
      { text: 'Responsive Web Design', proof: 'responsive' },
      { text: 'Tailwind CSS' },
    ],
  },
];

export interface Job {
  role: string;
  company: string;
  period: string;
  note: string;
  bullets: Line[];
}

export const EXPERIENCE: Job[] = [
  {
    role: 'Front-End Developer',
    company: 'Altatech Solutions Inc.',
    period: 'Oct 2023 – July 2024',
    note: 'the one I’m proudest of — real tourists used this',
    bullets: [
      {
        text: 'Helped in the development of new features and maintenance of Baguio VISITA, a web platform registration and monitoring system in collaboration with the Department of Tourism and the Tourism Promotions Board. This system streamlined tourist processes in the city.',
        proof: 'visita',
      },
    ],
  },
  {
    role: 'IT Staff / Systems Developer',
    company: 'GoodTaste-Otek',
    period: 'April 2023 – Sept 2023',
    note: 'first dev job. real users, real HR people, real deadlines',
    bullets: [
      { text: 'Development of a Human Resource Information System for the company using PHP.', proof: 'hris' },
      { text: 'Optimized database queries for improved system performance and faster data retrieval.', proof: 'queries' },
      { text: 'Conducted system testing and debugging to ensure smooth deployment and minimize errors in production.' },
      { text: 'Provided documentation and training to HR staff on system usage and best practices.' },
    ],
  },
];

/**
 * Tailored links — send a different link with each application:
 *   https://nico-portfolio-iota.vercel.app/?for=Acme
 *   https://nico-portfolio-iota.vercel.app/?for=Acme%20Corp&focus=reactive-forms,rxjs,visita
 * `for` greets the company by name; `focus` pre-highlights those lines (any ProofId).
 * Without `focus`, these defaults are highlighted:
 */
export const DEFAULT_FOCUS: ProofId[] = ['angular', 'reactive-forms', 'rxjs', 'visita'];

export interface Project {
  name: string;
  kind: string;
  years: string;
  summary: string;
  stack: string[];
  /** Open this proof on page 1 */
  proof?: ProofId;
  live?: string;
  source?: string;
}

export const PROJECTS: Project[] = [
  {
    name: 'The Annotated Resume',
    kind: 'Personal project',
    years: '2026',
    summary:
      'This site. My resume as a web page where every claim unfolds into a live demo, with my own notes in the margins. Prints back to a clean PDF.',
    stack: ['Angular 22', 'Signals', '@defer', 'RxJS', 'Reactive Forms', 'Tailwind CSS', 'Vercel'],
    live: 'https://nico-portfolio-iota.vercel.app',
    source: 'https://github.com/nic0-10/nico-portfolio',
  },
  {
    name: 'Baguio VISITA',
    kind: 'Altatech Solutions Inc.',
    years: '2023 – 2024',
    summary:
      'Web platform for tourist registration and monitoring in Baguio City, built with the Department of Tourism and the Tourism Promotions Board. I built new features and maintained it.',
    stack: ['Front-end', 'Government partners', 'Feature development', 'Maintenance'],
    proof: 'visita',
  },
  {
    name: 'Human Resource Information System',
    kind: 'GoodTaste-Otek',
    years: '2023',
    summary:
      'In-house HR system for the company: built it in PHP, optimized its database queries, tested it for production, and trained the HR staff who used it.',
    stack: ['PHP', 'SQL', 'Testing', 'Documentation', 'Training'],
    proof: 'hris',
  },
];

/** Handwritten margin notes, in my own voice. */
export const NOTES = {
  header: 'hi! this is my actual resume. the underlined bits open up — go on, poke one →',
  profile: 'tl;dr — I really like Angular',
  education: 'class of 2023',
  skills: 'these aren’t just words. click one and it proves itself',
  contact: 'fastest way to reach me',
  ps: 'P.S. this page is the project.',
  page2: 'page 2 — projects',
  page2Back: 'back to page 1',
  projects: 'room for more — the next one goes right here',
  /** {company} is replaced with the name from ?for= */
  tailored: 'hi {company} team! I made this copy for you — the lines I highlighted are the ones I think matter most for your role.',
};
