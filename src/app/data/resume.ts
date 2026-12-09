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
  | 'endpoint-security'
  | 'workpass'
  | 'buildpass'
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
  'endpoint-security': 'Backend endpoint security',
  workpass: 'WorkPASS',
  buildpass: 'BuildPASS',
  visita: 'Baguio VISITA',
};

export const PROFILE = {
  name: 'Nico Remiendo',
  title: 'Junior Software Engineer',
  photo: '/nico.jpg',
  location: 'Baguio City, Philippines',
  email: 'nicoremiendo01@gmail.com',
  links: {
    github: 'https://github.com/nic0-10',
    linkedin: 'https://www.linkedin.com/in/nico-remiendo-0a4212368/',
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
      { text: 'API endpoint security' },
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
    role: 'Junior Software Engineer',
    company: 'City Government of Baguio',
    period: 'July 2024 – Present',
    note: 'where I am now — city systems real people use every day',
    bullets: [
      {
        text: 'Team developer on WorkPASS, Baguio City’s online work permit system that connects the Mayor’s Office, PESO, City Health and the City Police for one-stop applications.',
        proof: 'workpass',
      },
      {
        text: 'Team developer on BuildPASS, the city’s online building permit system with real-time application tracking and evaluator–applicant messaging.',
        proof: 'buildpass',
      },
      {
        text: 'Focused on the front end and on securing backend API endpoints, working closely with the rest of the development team.',
        proof: 'endpoint-security',
      },
    ],
  },
  {
    role: 'Front-End Developer',
    company: 'Altatech Solutions Inc.',
    period: 'Oct 2023 – July 2024',
    note: 'real tourists used this',
    bullets: [
      {
        text: 'Helped in the development of new features and maintenance of Baguio VISITA, a tourist registration and monitoring platform built with the Department of Tourism and the Tourism Promotions Board.',
        proof: 'visita',
      },
    ],
  },
  {
    role: 'IT Staff / Systems Developer',
    company: 'GoodTaste-Otek',
    period: 'April 2023 – Sept 2023',
    note: 'first dev job',
    bullets: [
      { text: 'Built and supported an internal web system for the company in PHP.' },
      { text: 'Testing, debugging, documentation and user training.' },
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
export const DEFAULT_FOCUS: ProofId[] = ['angular', 'workpass', 'buildpass', 'endpoint-security'];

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
    name: 'WorkPASS',
    kind: 'City Government of Baguio · online work permits',
    years: '2024 – Present',
    summary:
      'One-stop online work permit application for Baguio City. Applicants file once and the Mayor’s Office, PESO, City Health and the City Police process it in parallel; the permit comes back as a digital pass with a QR code.',
    stack: ['Front-end', 'Backend endpoint security', 'Government system'],
    proof: 'workpass',
    live: 'https://workpass.baguio.gov.ph',
  },
  {
    name: 'BuildPASS',
    kind: 'City Government of Baguio · online building permits',
    years: '2024 – Present',
    summary:
      'Online building permit application for Baguio City: one place to submit requirements to every office involved, with real-time tracking and messaging between evaluators and applicants.',
    stack: ['Front-end', 'Backend endpoint security', 'Government system'],
    proof: 'buildpass',
    live: 'https://buildpass.baguio.gov.ph',
  },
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
