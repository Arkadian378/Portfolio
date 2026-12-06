/**
 * Unica fonte di verità per i contenuti del portfolio.
 * Alimenta sia la scena 3D (CyberZones / HUD) sia la ClassicView.
 * Sostituisci i placeholder con i tuoi dati reali.
 */

// ─── Tipi ────────────────────────────────────────────────────────────────────

export type ResearchTag =
  | 'MARL'
  | 'RL'
  | 'Cooperative'
  | 'Competitive'
  | 'Communication'
  | 'Credit Assignment'
  | 'Offline RL'
  | 'Robotics'
  | 'Game Theory'
  | 'Representation Learning'
  | 'Continual Learning'
  | 'LLM Agents'
  | 'Deception'
  | 'Topology'
  | 'Classical ML';

/** in-progress e planned: paper non ancora uscito (si vede come badge WIP / PLANNED). */
export type VenueType = 'conference' | 'journal' | 'workshop' | 'preprint' | 'in-progress' | 'planned';

export interface ExternalLinks {
  arxiv?: string;
  github?: string;
  pdf?: string;
  project?: string;
  /** Modello o dataset su Hugging Face. */
  huggingface?: string;
  video?: string;
}

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  /** Nome esatto dell'autore da evidenziare nella lista (te stesso). */
  highlightAuthor?: string;
  venue: string;
  venueShort: string;
  venueType: VenueType;
  year: number;
  abstract: string;
  tags: ResearchTag[];
  links: ExternalLinks;
  bibtex: string;
  /** TL;DR di una riga, usato nelle card e nella meta description. */
  tldr?: string;
  /** Contributi principali, mostrati come elenco nella pagina del paper. */
  contributions?: string[];
  /** Risultati chiave mostrati come "readout" nella pagina del paper. */
  results?: { label: string; value: string }[];
  featured?: boolean;
  award?: string;
}

export type ProjectStatus = 'active' | 'completed' | 'archived' | 'planned';

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  stack: string[];
  tags: ResearchTag[];
  status: ProjectStatus;
  year: number;
  links: ExternalLinks;
  /** Metriche chiave mostrate come "readout" nell'HUD. */
  metrics?: { label: string; value: string }[];
}

/** Tappa del percorso: studi, lab, conferenze, premi, insegnamento. */
export type TimelineKind = 'education' | 'lab' | 'conference' | 'award' | 'teaching';

export interface TimelineEvent {
  id: string;
  /** Inizio, formato 'YYYY' o 'YYYY-MM'. */
  start: string;
  /** Fine ('YYYY' / 'YYYY-MM'); ometti per eventi puntuali, usa 'present' se è in corso. */
  end?: string;
  kind: TimelineKind;
  title: string;
  place: string;
  location?: string;
  description?: string;
  link?: string;
}

/** News mostrate nell'hub, nel ticker e nella vista classica (più recenti in alto in automatico). */
export type NewsKind = 'paper' | 'talk' | 'award' | 'release' | 'event';

export interface NewsItem {
  /** Data ISO 'YYYY-MM-DD'. */
  date: string;
  kind: NewsKind;
  text: string;
  /** Collega la news a un paper o progetto: si apre la sua scheda. */
  paperId?: string;
  projectId?: string;
  link?: string;
}

/**
 * Clip dei tuoi agenti per il mini-player.
 * src: file in /public (es. '/replays/mio-run.mp4') oppure URL. Formati: mp4/webm (consigliati) o gif.
 * Le GIF si vedono nel player ma sullo schermo 3D compare solo il poster.
 */
export interface AgentReplay {
  id: string;
  title: string;
  env: string;
  description: string;
  src: string;
  /** Immagine di anteprima (jpg/png). Consigliata, soprattutto per le gif. */
  poster?: string;
  agents: number;
  tags: ResearchTag[];
  paperId?: string;
  projectId?: string;
}

export interface Bio {
  name: string;
  handle: string;
  role: string;
  affiliation: string;
  location: string;
  tagline: string;
  summary: string;
  interests: string[];
  cvUrl: string;
  avatarUrl?: string;
}

export interface Contacts {
  email: string;
  github: string;
  googleScholar: string;
  linkedin?: string;
  huggingface?: string;
  x?: string;
  orcid?: string;
  website?: string;
}

export type SkillTreeId = 'rl' | 'marl' | 'eng';

export interface Skill {
  id: string;
  tree: SkillTreeId;
  /** Nome "in codice" mostrato come titolo dell'impianto. */
  codename: string;
  name: string;
  description: string;
  /** Frase breve, tono da log di sistema. */
  flavor: string;
  /** Livello reale (0..max). */
  level: number;
  max: number;
  /** Nodo principale (cornice grande) o secondario. */
  major?: boolean;
  /** Posizione nella griglia dell'albero: colonna 0-2, riga 0-3. */
  col: number;
  row: number;
  /** Nodi che devono avere almeno 1 punto per sbloccare questo. */
  parents?: string[];
  /** Prove concrete della skill: id di pubblicazioni e progetti (almeno una). */
  evidence: { papers?: string[]; projects?: string[] };
}

export interface SkillTree {
  id: SkillTreeId;
  label: string;
  attribute: string;
}

export interface ResearchData {
  bio: Bio;
  publications: Publication[];
  projects: Project[];
  contacts: Contacts;
}

// ─── Dati (placeholder realistici) ───────────────────────────────────────────

const ME = 'Gabriele Ottiglio';

export const bio: Bio = {
  name: ME,
  handle: 'g.ottiglio',
  role: 'PhD Candidate in Reinforcement Learning',
  affiliation: 'Sapienza University of Rome',
  location: 'Rome, IT',
  tagline: 'Teaching swarms of agents to cooperate, compete and communicate.',
  summary:
    'I study how multiple learning agents can coordinate under partial observability. ' +
    'My work spans credit assignment in cooperative MARL, emergent communication protocols ' +
    'and sample-efficient policy learning, with applications to multi-robot systems.',
  interests: [
    'Multi-Agent Reinforcement Learning',
    'Credit Assignment & Value Decomposition',
    'Emergent Communication',
    'Offline & Sample-Efficient RL',
    'Game-Theoretic Learning',
  ],
  cvUrl: '/cv.pdf',
};

const GH = 'https://github.com/Arkadian378';
const bib = (key: string, title: string, authors: string, year: number, note: string, url: string) =>
  `@misc{${key},
  title  = {${title}},
  author = {${authors}},
  year   = {${year}},
  note   = {${note}},
  url    = {${url}}
}`;

export const publications: Publication[] = [
  {
    id: 'neax',
    title: 'NEAX: Counterfactual Capacity Verification for Adaptive Neural Expansion in Continual Learning',
    authors: [ME, 'Simone Scardapane'],
    highlightAuthor: ME,
    venue: 'Preprint, under revision (Sapienza University of Rome)',
    venueShort: 'PREPRINT 2026',
    venueType: 'preprint',
    year: 2026,
    abstract:
      'A compact network learns from a stream of minibatches with online replay. A detector combines BALD uncertainty ' +
      'and CKA feature drift to propose growth; a verifier then trains two copies of the current snapshot, one with an ' +
      'extra zero-output residual block, and accepts the expansion only if the grown copy measurably reduces held-out ' +
      'loss on recent and replayed data. A hard parameter/FLOP budget can veto growth, and accepted blocks are consolidated ' +
      'with distillation against the pre-insertion teacher.',
    tags: ['Continual Learning', 'Representation Learning'],
    links: { github: `${GH}/NEAX` },
    bibtex: bib('ottiglio2026neax', 'NEAX: Counterfactual Capacity Verification for Adaptive Neural Expansion in Continual Learning', 'Ottiglio, Gabriele and Scardapane, Simone', 2026, 'Preprint', `${GH}/NEAX`),
    tldr: 'Grow the network only when a counterfactual copy proves the extra capacity actually helps.',
    contributions: [
      'A detector that proposes growth from BALD uncertainty and CKA representation drift.',
      'A counterfactual verifier: grown vs unchanged copy, growth accepted only on measured held-out gain.',
      'Budgeted insertion and consolidation, with every probe run in an isolated RNG context.',
    ],
    featured: true,
  },
  {
    id: 'raven',
    title: "RAVEN: Self-Play Reinforcement Learning for Ravensburger's Labyrinth",
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Paper in preparation',
    venueShort: 'WIP 2026',
    venueType: 'in-progress',
    year: 2026,
    abstract:
      'Labyrinth is a 2–4 player board game where the board itself moves and every player hides their targets, which makes ' +
      'it a multi-agent POMDP with a large structured action space and a lot of luck. RAVEN goes from behaviour cloning to ' +
      'PPO league self-play to AlphaZero with information-set MCTS and an opponent model, and plays at the real table against people.',
    tags: ['MARL', 'RL', 'Competitive', 'Game Theory'],
    links: { github: `${GH}/Raven`, huggingface: 'https://huggingface.co/Gab378/raven', video: '/replays/raven.mp4' },
    bibtex: bib('ottiglio2026raven', "RAVEN: Self-Play Reinforcement Learning for Ravensburger's Labyrinth", 'Ottiglio, Gabriele', 2026, 'In preparation', `${GH}/Raven`),
    tldr: 'An AlphaZero-style agent for a 4-player, hidden-information board game that moves under your feet.',
    contributions: [
      'A rules engine and PettingZoo/Gymnasium environment with full or partial observability.',
      'A pipeline from behaviour cloning to PPO league self-play to information-set MCTS with an opponent model.',
      'A web app to play RAVEN at the real table, replay any game and run training.',
    ],
    results: [
      { label: 'Players', value: '4' },
      { label: 'Actions', value: '97' },
      { label: 'MCTS sims', value: '512' },
    ],
    featured: true,
  },
  {
    id: 'marl-to-lie',
    title: 'MARL to Lie: When and How Deception Emerges in a Multi-Agent Social Deduction Game',
    authors: [ME, 'Simone Scardapane'],
    highlightAuthor: ME,
    venue: 'Work in progress',
    venueShort: 'WIP 2026',
    venueType: 'in-progress',
    year: 2026,
    abstract:
      'CorruptPoliceBench is a social deduction benchmark where three police teams hunt two thieves across a subway map, ' +
      'while two of the twelve cops are secretly paid by the thieves. Every state change is logged with a visibility tag, ' +
      'so deception becomes verifiable: we compare what agents say with what they know, and train LLM agents with multi-turn ' +
      'GRPO and self-play to study when lying appears.',
    tags: ['MARL', 'LLM Agents', 'Deception', 'Competitive'],
    links: { github: `${GH}/MARL-to-Lie` },
    bibtex: bib('ottiglio2026marltolie', 'MARL to Lie: When and How Deception Emerges in a Multi-Agent Social Deduction Game', 'Ottiglio, Gabriele and Scardapane, Simone', 2026, 'Work in progress', `${GH}/MARL-to-Lie`),
    tldr: 'A benchmark where lies are checkable, to see when LLM agents learn to deceive.',
    featured: true,
  },
  {
    id: 'topozero',
    title: 'TopoZero: MuZero with Topological World Models',
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Work in progress',
    venueShort: 'WIP 2026',
    venueType: 'in-progress',
    year: 2026,
    abstract:
      'TopoZero adds a slow topological loop to Gumbel MuZero: persistent homology on the reachability graph of the replay ' +
      'buffer finds regions and gates (doors), and a contrastive reachability loss shapes the world model. The prototype runs ' +
      'on LightZero grid worlds and compares discovered gates with the true ones.',
    tags: ['RL', 'Topology', 'Representation Learning'],
    links: { github: `${GH}/TopoZero` },
    bibtex: bib('ottiglio2026topozero', 'TopoZero: MuZero with Topological World Models', 'Ottiglio, Gabriele', 2026, 'Work in progress', `${GH}/TopoZero`),
    tldr: 'Persistent homology on the replay graph to find the doors of the world, then plan through them.',
  },
  {
    id: 'rks',
    title: 'Kinematic Sheaves for the Coordination and Communication of Heterogeneous Robots with Multi-Agent Reinforcement Learning',
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Research proposal, prototype',
    venueShort: 'WIP 2026',
    venueType: 'in-progress',
    year: 2026,
    abstract:
      'Cellular sheaves model what heterogeneous robots must agree on when they manipulate a shared object. RKS implements ' +
      'velocity sheaves over SE(3), UR5 and Franka kinematics, a two-arm transport environment, and MAPPO with sheaf ' +
      'communication layers compared against CommNet, GAT and MPNN.',
    tags: ['MARL', 'Communication', 'Robotics', 'Topology'],
    links: { github: `${GH}/RKS` },
    bibtex: bib('ottiglio2026rks', 'Kinematic Sheaves for the Coordination and Communication of Heterogeneous Robots with Multi-Agent Reinforcement Learning', 'Ottiglio, Gabriele', 2026, 'Work in progress', `${GH}/RKS`),
    tldr: 'Sheaf Laplacians as the communication layer between robot arms that share a load.',
  },
  {
    id: 'mas-collab',
    title: 'Collaboration in Multi-Agent LLM Swarms',
    authors: [ME, 'Daniele Tegliucci', 'Egnald Cela', 'Matteo Migliarini'],
    highlightAuthor: ME,
    venue: 'Work in progress (BAINSA)',
    venueShort: 'WIP 2026',
    venueType: 'in-progress',
    year: 2026,
    abstract:
      'M independent LLM agents work on the same task, each in its own sandbox, with or without a shared channel. Every post ' +
      'and every read on the channel is logged, to study what actually improves the swarm’s score: free-form boards, ' +
      'leaderboards only, anonymity, delays and other ablations.',
    tags: ['MARL', 'LLM Agents', 'Communication', 'Cooperative'],
    links: { github: `${GH}/Multi-Agent-System-BAINSA` },
    bibtex: bib('ottiglio2026mascollab', 'Collaboration in Multi-Agent LLM Swarms', 'Ottiglio, Gabriele and Tegliucci, Daniele and Cela, Egnald and Migliarini, Matteo', 2026, 'Work in progress', `${GH}/Multi-Agent-System-BAINSA`),
    tldr: 'A testbed that logs every message, to see why a swarm of LLM agents does better than one.',
  },
  {
    id: 'clea',
    title: 'CLEA: Cleaning Agents that Coordinate their Actions',
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Planned',
    venueShort: 'PLANNED',
    venueType: 'planned',
    year: 2026,
    abstract: 'Cleaning agents that collaborate to make coordinated actions. Project and paper planned.',
    tags: ['MARL', 'Cooperative', 'Credit Assignment'],
    links: { github: `${GH}/CLEA` },
    bibtex: bib('ottiglio2026clea', 'CLEA: Cleaning Agents that Coordinate their Actions', 'Ottiglio, Gabriele', 2026, 'Planned', `${GH}/CLEA`),
  },
  {
    id: 'cardistry-gym',
    title: 'CardistryGym: A Benchmark for Learning Dexterity in Robotic Systems',
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Planned',
    venueShort: 'PLANNED',
    venueType: 'planned',
    year: 2026,
    abstract: 'A benchmark to learn dexterity in robotic systems through card manipulation. Planned.',
    tags: ['RL', 'Robotics'],
    links: { github: `${GH}/CardistryGym` },
    bibtex: bib('ottiglio2026cardistry', 'CardistryGym: A Benchmark for Learning Dexterity in Robotic Systems', 'Ottiglio, Gabriele', 2026, 'Planned', `${GH}/CardistryGym`),
  },
  {
    id: 'ig-isvm',
    title: 'IG-ISVM: An Information-Theoretic Filtering Framework for Incremental Support Vector Machines',
    authors: [ME],
    highlightAuthor: ME,
    venue: 'Preprint, Zenodo',
    venueShort: 'PREPRINT 2025',
    venueType: 'preprint',
    year: 2025,
    abstract:
      'IG-ISVM selects candidate updates for incremental SVMs with mutual information and adds a safe update mechanism ' +
      'that prevents accuracy degradation, for streaming data and adaptive learning. Evaluated on Iris, Breast Cancer ' +
      'Wisconsin and Covertype streams.',
    tags: ['Continual Learning', 'Classical ML'],
    links: { github: `${GH}/IG-ISVM`, pdf: 'https://zenodo.org/records/15492715' },
    bibtex: bib('ottiglio2025igisvm', 'IG-ISVM: An Information-Theoretic Filtering Framework for Incremental Support Vector Machines', 'Ottiglio, Gabriele', 2025, 'Preprint, Zenodo', 'https://zenodo.org/records/15492715'),
    tldr: 'Mutual information decides which samples an incremental SVM should learn from.',
  },
];

export const projects: Project[] = [
  {
    id: 'raven',
    title: 'RAVEN',
    summary: "Self-play agent for Ravensburger's Labyrinth, in the spirit of AlphaGo and AlphaZero.",
    description:
      'A 4-player, hidden-information board game where the maze itself moves, used as a multi-agent POMDP testbed. ' +
      'Rules engine and PettingZoo/Gymnasium environment, then a pipeline from behaviour cloning to PPO league ' +
      'self-play to AlphaZero with information-set MCTS and an opponent model. A web app lets you play against RAVEN, ' +
      'replay any game and launch or watch training runs.',
    stack: ['Python', 'PyTorch', 'MCTS', 'PettingZoo', 'Gymnasium'],
    tags: ['MARL', 'RL', 'Competitive', 'Game Theory'],
    status: 'active',
    year: 2026,
    links: { github: `${GH}/Raven`, huggingface: 'https://huggingface.co/Gab378/raven', video: '/replays/raven.mp4' },
    metrics: [
      { label: 'Players', value: '4' },
      { label: 'Actions', value: '97' },
      { label: 'MCTS sims', value: '512' },
    ],
  },
  {
    id: 'clea',
    title: 'CLEA',
    summary: 'Cleaning agents that collaborate to make coordinated actions.',
    description: 'A cooperative multi-agent project: a team of cleaning agents that has to split the work and act in a coordinated way. Planned, paper to follow.',
    stack: ['Python', 'PyTorch'],
    tags: ['MARL', 'Cooperative'],
    status: 'planned',
    year: 2026,
    links: { github: `${GH}/CLEA` },
  },
  {
    id: 'rlx',
    title: 'RLX',
    summary: 'RL, Deep RL and MARL algorithms from scratch, with a live dashboard to watch them learn.',
    description:
      'Clean reference implementations written from first principles with NumPy, behind small typed interfaces and covered ' +
      'by tests. The web dashboard lets you pick an environment and an algorithm, watch values and policy evolve live, ' +
      'replay the greedy agent, play the environment yourself or draw your own grid world.',
    stack: ['Python', 'NumPy', 'pytest'],
    tags: ['RL', 'MARL'],
    status: 'active',
    year: 2026,
    links: { github: `${GH}/RLX` },
  },
  {
    id: 'halo',
    title: 'HALO',
    summary: 'Personal research and life AI assistant.',
    description: 'An AI assistant for research and everyday life. Planned.',
    stack: ['LLMs', 'Python'],
    tags: ['LLM Agents'],
    status: 'planned',
    year: 2026,
    links: { github: `${GH}/HALO` },
  },
  {
    id: 'snake-ai',
    title: 'Snake AI',
    summary: 'An agent that learns to play Snake with Deep Q-Learning.',
    description:
      'Deep Q-Network with experience replay and epsilon-greedy exploration. The state encodes snake position, food and ' +
      'nearby dangers; the agent chooses left, right or straight.',
    stack: ['Python', 'PyTorch', 'PyGame', 'NumPy'],
    tags: ['RL'],
    status: 'completed',
    year: 2026,
    links: { github: `${GH}/Snake-AI` },
  },
  {
    id: 'diffx',
    title: 'DiffX',
    summary: 'Automatic differentiation and MLP engine from scratch, in pure Python.',
    description:
      'A dynamic autodiff engine on computational graphs, 2D tensors, a modular MLP, SGD, MSE and stabilised cross-entropy, ' +
      'and a full benchmark against PyTorch on Iris.',
    stack: ['Python', 'Matplotlib'],
    tags: ['Classical ML'],
    status: 'completed',
    year: 2025,
    links: { github: `${GH}/Diffx` },
  },
  {
    id: 'pagerank',
    title: 'PageRank',
    summary: 'PageRank from scratch, then improved with machine learning.',
    description: 'A full implementation of PageRank written from scratch, extended with ML on user preference data.',
    stack: ['Python'],
    tags: ['Classical ML'],
    status: 'completed',
    year: 2026,
    links: { github: `${GH}/PageRank` },
  },
  {
    id: 'admin-website',
    title: 'Admin Template Website',
    summary: 'Admin dashboard template for the web.',
    description: 'A reusable admin dashboard template with data grids and charts.',
    stack: ['React', 'MUI', 'Redux Toolkit', 'Nivo'],
    tags: [],
    status: 'completed',
    year: 2026,
    links: { github: `${GH}/Admin-Template-Website` },
  },
  {
    id: 'neural-grid',
    title: 'Neural Grid',
    summary: 'This site: a 3D cyberpunk research portfolio.',
    description: 'Next.js, React Three Fiber and postprocessing, with a scroll landing, holographic zones, paper pages, a skill game and a replay player.',
    stack: ['Next.js', 'React Three Fiber', 'Three.js', 'Tailwind'],
    tags: [],
    status: 'active',
    year: 2026,
    links: { github: `${GH}/Portfolio` },
    metrics: [{ label: 'Zones', value: '7' }],
  },
];


export const contacts: Contacts = {
  email: 'gabrieleottiglio@gmail.com',
  github: 'https://github.com/Arkadian378',
  googleScholar: 'https://scholar.google.com/citations?user=XXXXXXX',
  huggingface: 'https://huggingface.co/Gab378',
  // Aggiungi quando vuoi: linkedin, x, orcid, website.
};

// ─── Percorso (timeline) ─────────────────────────────────────────────────────

export const timeline: TimelineEvent[] = [
  {
    id: 'bsc', start: '2018', end: '2021', kind: 'education',
    title: 'BSc in Computer Engineering', place: 'Università di Esempio', location: 'Milano, IT',
    description: 'Thesis: Q-learning for traffic-light control.',
  },
  {
    id: 'msc', start: '2021', end: '2023', kind: 'education',
    title: 'MSc in Artificial Intelligence', place: 'Politecnico di Esempio', location: 'Torino, IT',
    description: '110/110 cum laude. Thesis on graph-based communication in MARL.',
  },
  {
    id: 'phd', start: '2023-11', end: 'present', kind: 'education',
    title: 'PhD in Computer Science', place: 'Università di Esempio', location: 'Milano, IT',
    description: 'Scalable credit assignment for large cooperative agent teams.',
  },
  {
    id: 'ta', start: '2024-02', end: 'present', kind: 'teaching',
    title: 'Teaching Assistant: Reinforcement Learning', place: 'Università di Esempio', location: 'Milano, IT',
  },
  {
    id: 'aamas24', start: '2024-05', kind: 'conference',
    title: 'First paper presented at AAMAS', place: 'AAMAS 2024', location: 'Auckland, NZ',
  },
  {
    id: 'intern', start: '2025-06', end: '2025-09', kind: 'lab',
    title: 'Research Intern: Multi-Agent Systems', place: 'Example AI Lab', location: 'London, UK',
    description: 'Large-scale self-play for mixed cooperative-competitive environments.',
  },
  {
    id: 'neurips25', start: '2025-12', kind: 'award',
    title: 'Spotlight at NeurIPS', place: 'NeurIPS 2025', location: 'San Diego, US',
  },
  {
    id: 'visit', start: '2026-03', end: '2026-06', kind: 'lab',
    title: 'Visiting Researcher', place: 'Example Robotics Group', location: 'Zürich, CH',
    description: 'Sim-to-real transfer for drone swarms.',
  },
];

// ─── News ────────────────────────────────────────────────────────────────────

export const news: NewsItem[] = [
  { date: '2026-12-04', kind: 'event', text: 'Started HALO, a personal research and life AI assistant.', projectId: 'halo' },
  { date: '2026-12-01', kind: 'paper', text: 'NEAX code is public, reorganised for the revision of the preprint with Simone Scardapane.', paperId: 'neax' },
  { date: '2026-11-25', kind: 'event', text: 'New research lines: TopoZero (topological MuZero) and RKS (kinematic sheaves for robot teams).', paperId: 'topozero' },
  { date: '2026-11-23', kind: 'event', text: 'Started MARL to Lie with Simone Scardapane: when do LLM agents learn to deceive?', paperId: 'marl-to-lie' },
  { date: '2026-11-21', kind: 'release', text: 'RAVEN: a self-play agent for Labyrinth, now playing against people at the real table.', projectId: 'raven' },
  { date: '2026-11-20', kind: 'release', text: 'RLX: RL algorithms from scratch with a live dashboard.', projectId: 'rlx' },
  { date: '2026-11-11', kind: 'event', text: 'Started a study on collaboration in multi-agent LLM swarms at BAINSA, with Daniele Tegliucci, Egnald Cela and Matteo Migliarini.', paperId: 'mas-collab' },
  { date: '2025-05-22', kind: 'paper', text: 'IG-ISVM preprint published on Zenodo.', paperId: 'ig-isvm' },
];

// ─── Replay degli agenti (mini-player) ───────────────────────────────────────

export const agentReplays: AgentReplay[] = [
  {
    id: 'raven', title: 'RAVEN vs 3 humans', env: 'Labyrinth · real board', agents: 4,
    description: 'RAVEN plays Labyrinth against three people at a real table, next to the engine replay. It learned the game only by playing itself.',
    src: '/replays/raven.mp4', poster: '/replays/raven.jpg',
    tags: ['MARL', 'RL', 'Competitive'], projectId: 'raven', paperId: 'raven',
  },
  {
    id: 'formation', title: 'Goal-tracking formation', env: 'MPE · spread-v3', agents: 5,
    description: 'Five agents learn to hold a pentagon around a moving target with a single shared reward.',
    src: '/replays/formation.mp4', poster: '/replays/formation.jpg',
    tags: ['MARL', 'Cooperative', 'Credit Assignment'], paperId: 'clea',
  },
  {
    id: 'pursuit', title: 'Pursuit-evasion', env: 'Predator-prey · 2v4', agents: 6,
    description: 'Two learned pursuers (magenta) corner four evaders. Equilibrium found by self-play.',
    src: '/replays/pursuit.mp4', poster: '/replays/pursuit.jpg',
    tags: ['MARL', 'Competitive', 'Deception'], paperId: 'marl-to-lie',
  },
  {
    id: 'comm', title: 'Emergent messaging', env: 'Referential game · 6 agents', agents: 6,
    description: 'Agents learn a discrete protocol: the violet packet is a message the speaker chose to send.',
    src: '/replays/comm.mp4', poster: '/replays/comm.jpg',
    tags: ['MARL', 'Communication'], paperId: 'mas-collab',
  },
  {
    id: 'swarm', title: 'Swarm coverage', env: 'Swarm-Lab · 26 drones', agents: 26,
    description: 'Decentralised flocking that follows a moving region of interest. GIF example.',
    src: '/replays/swarm.gif', poster: '/replays/swarm.jpg',
    tags: ['MARL', 'Robotics'], paperId: 'rks',
  },
];

// ─── Skill matrix ────────────────────────────────────────────────────────────

export const skillTrees: SkillTree[] = [
  { id: 'rl', label: 'RL_CORE', attribute: 'REINFORCEMENT LEARNING' },
  { id: 'marl', label: 'MULTI_AGENT', attribute: 'MULTI-AGENT SYSTEMS' },
  { id: 'eng', label: 'ENGINEERING', attribute: 'RESEARCH ENGINEERING' },
];

export const skills: Skill[] = [
  // ── RL core ──
  {
    id: 'pg', tree: 'rl', codename: 'ASCENT_PROTOCOL', name: 'Policy Gradients',
    description: 'PPO, A2C, SAC: from derivations to stable large-batch training.',
    flavor: 'Follow the gradient. Never look down.',
    level: 3, max: 3, major: true, col: 1, row: 0,
    evidence: { papers: ['raven', 'rks'], projects: ['rlx'] },
  },
  {
    id: 'value', tree: 'rl', codename: 'Q-LEDGER', name: 'Value-Based RL',
    description: 'DQN family, distributional critics, target networks.',
    flavor: 'Every action has a price. I keep the books.',
    level: 2, max: 2, col: 0, row: 0,
    evidence: { projects: ['snake-ai', 'rlx'] },
  },
  {
    id: 'mbrl', tree: 'rl', codename: 'DREAM_ENGINE', name: 'Model-Based RL',
    description: 'MuZero-style world models and planning with tree search.',
    flavor: 'Simulate a thousand futures before breakfast.',
    level: 2, max: 3, major: true, col: 1, row: 1, parents: ['pg'],
    evidence: { papers: ['topozero', 'raven'] },
  },
  {
    id: 'offline', tree: 'rl', codename: 'COLD_STORAGE', name: 'Continual Learning',
    description: 'Learning from streams without forgetting: replay, growth on demand, incremental models.',
    flavor: 'Yesterday’s data is gone. Yesterday’s skills are not.',
    level: 1, max: 2, col: 2, row: 1, parents: ['pg'],
    evidence: { papers: ['neax', 'ig-isvm'] },
  },
  {
    id: 'explore', tree: 'rl', codename: 'CURIOSITY_DRIVE', name: 'Exploration',
    description: 'Exploration in sparse-reward worlds, and fixing search that refuses to explore.',
    flavor: 'The map ends here. Good.',
    level: 1, max: 3, major: true, col: 1, row: 2, parents: ['mbrl'],
    evidence: { papers: ['topozero'], projects: ['snake-ai'] },
  },
  {
    id: 'theory', tree: 'rl', codename: 'BOUND_BREAKER', name: 'Topology & Sheaves',
    description: 'Persistent homology, cellular sheaves and Lie groups as tools for learning agents.',
    flavor: 'Count the holes first. Then plan around them.',
    level: 1, max: 2, col: 0, row: 2, parents: ['explore'],
    evidence: { papers: ['topozero', 'rks'] },
  },

  // ── Multi-agent ──
  {
    id: 'ctde', tree: 'marl', codename: 'HIVE_LINK', name: 'CTDE',
    description: 'Centralised training, decentralised execution: MAPPO, QMIX and friends.',
    flavor: 'Train as one mind. Act as many.',
    level: 3, max: 3, major: true, col: 1, row: 0,
    evidence: { papers: ['rks', 'clea'] },
  },
  {
    id: 'credit', tree: 'marl', codename: 'BLAME_SPLITTER', name: 'Credit Assignment',
    description: 'Value decomposition and counterfactual baselines for large teams.',
    flavor: 'The team won. Who actually did it?',
    level: 3, max: 3, major: true, col: 1, row: 1, parents: ['ctde'],
    evidence: { papers: ['clea', 'mas-collab'] },
  },
  {
    id: 'comm', tree: 'marl', codename: 'WHISPER_NET', name: 'Emergent Comm.',
    description: 'Learned message passing between agents, from sheaf layers to LLM message boards.',
    flavor: 'They invented a language. It is mostly silence.',
    level: 2, max: 2, col: 0, row: 1, parents: ['ctde'],
    evidence: { papers: ['rks', 'mas-collab'] },
  },
  {
    id: 'games', tree: 'marl', codename: 'NASH_GAMBIT', name: 'Game Theory',
    description: 'Equilibria, hidden information and opponent modelling in many-player games.',
    flavor: 'Nobody moves. Everybody loses a little less.',
    level: 1, max: 2, col: 2, row: 1, parents: ['ctde'],
    evidence: { papers: ['marl-to-lie', 'raven'] },
  },
  {
    id: 'selfplay', tree: 'marl', codename: 'MIRROR_DUEL', name: 'Self-Play',
    description: 'League self-play, AlphaZero-style search and population training.',
    flavor: 'My toughest opponent is yesterday’s checkpoint.',
    level: 2, max: 3, major: true, col: 1, row: 2, parents: ['credit'],
    evidence: { papers: ['raven', 'marl-to-lie'], projects: ['raven'] },
  },
  {
    id: 'swarm', tree: 'marl', codename: 'SWARM_CALL', name: 'LLM Agent Swarms',
    description: 'Many language-model agents sharing a task, a channel and sometimes a lie.',
    flavor: 'Twelve agents. One message board. Two of them are lying.',
    level: 1, max: 1, col: 2, row: 2, parents: ['selfplay'],
    evidence: { papers: ['mas-collab', 'marl-to-lie'] },
  },

  // ── Engineering ──
  {
    id: 'torch', tree: 'eng', codename: 'TORCHBEARER', name: 'PyTorch',
    description: 'Custom training loops, profiling, mixed precision.',
    flavor: 'Autograd is a lifestyle.',
    level: 3, max: 3, major: true, col: 1, row: 0,
    evidence: { papers: ['raven', 'neax', 'topozero'], projects: ['snake-ai'] },
  },
  {
    id: 'jax', tree: 'eng', codename: 'VMAP_OVERDRIVE', name: 'From Scratch',
    description: 'Autodiff engines and RL algorithms written from first principles.',
    flavor: 'No framework was harmed. One was rebuilt.',
    level: 2, max: 3, major: true, col: 1, row: 1, parents: ['torch'],
    evidence: { projects: ['diffx', 'rlx'] },
  },
  {
    id: 'hpc', tree: 'eng', codename: 'CLUSTER_HYMN', name: 'HPC / SLURM',
    description: 'Cluster sweeps, containers and experiment orchestration.',
    flavor: 'sbatch --array=0-511 and go to sleep.',
    level: 1, max: 2, col: 0, row: 1, parents: ['torch'],
    evidence: { papers: ['marl-to-lie', 'mas-collab'] },
  },
  {
    id: 'ros', tree: 'eng', codename: 'IRON_REFLEX', name: 'Robot Kinematics',
    description: 'SE(3), Jacobians and multi-arm manipulation for learned controllers.',
    flavor: 'Two arms, one box, zero arguments.',
    level: 1, max: 2, col: 2, row: 1, parents: ['torch'],
    evidence: { papers: ['rks', 'cardistry-gym'] },
  },
  {
    id: 'webgl', tree: 'eng', codename: 'NEON_ARCHITECT', name: 'Three.js / R3F',
    description: 'Real-time 3D on the web. You are standing in it.',
    flavor: 'If it does not glow, it is not finished.',
    level: 1, max: 3, major: true, col: 1, row: 2, parents: ['jax'],
    evidence: { projects: ['neural-grid', 'admin-website'] },
  },
  {
    id: 'writing', tree: 'eng', codename: 'INK_DAEMON', name: 'Paper Writing',
    description: 'LaTeX, figures that tell the story, rebuttals that land.',
    flavor: 'Reviewer 2 has been neutralised.',
    level: 2, max: 2, col: 0, row: 2, parents: ['hpc'],
    evidence: { papers: ['neax', 'ig-isvm'] },
  },
];

export const researchData = { bio, publications, projects, contacts, timeline, news, agentReplays };

// ─── Helper ──────────────────────────────────────────────────────────────────

/** Pubblicazioni ordinate per anno (decrescente). */
export const publicationsByYear = (): Publication[] =>
  [...publications].sort((a, b) => b.year - a.year);

export const featuredPublications = (): Publication[] =>
  publications.filter((p) => p.featured);

/** Coautori aggregati da tutte le pubblicazioni (te escluso), ordinati per numero di paper. */
export interface Collaborator {
  name: string;
  papers: Publication[];
}

export const collaborators = (): Collaborator[] => {
  const map = new Map<string, Publication[]>();
  for (const p of publications) {
    for (const a of p.authors) {
      if (a === bio.name) continue;
      map.set(a, [...(map.get(a) ?? []), p]);
    }
  }
  return [...map.entries()]
    .map(([name, papers]) => ({ name, papers }))
    .sort((a, b) => b.papers.length - a.papers.length || a.name.localeCompare(b.name));
};

export const getPublicationById = (id: string): Publication | undefined =>
  publications.find((p) => p.id === id);

/** News dalla più recente. */
export const newsByDate = (): NewsItem[] => [...news].sort((a, b) => b.date.localeCompare(a.date));

/** Tappe del percorso dalla più recente. */
export const timelineByDate = (): TimelineEvent[] => [...timeline].sort((a, b) => b.start.localeCompare(a.start));

/** True se la clip è una gif (niente controlli di tempo, solo poster sullo schermo 3D). */
export const isGif = (src: string) => /\.gif($|\?)/i.test(src);

export const getProjectById = (id: string): Project | undefined => projects.find((p) => p.id === id);
