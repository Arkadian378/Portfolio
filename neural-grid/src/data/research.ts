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
  | 'Representation Learning';

export type VenueType = 'conference' | 'journal' | 'workshop' | 'preprint';

export interface ExternalLinks {
  arxiv?: string;
  github?: string;
  pdf?: string;
  project?: string;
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

export type ProjectStatus = 'active' | 'completed' | 'archived';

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
  affiliation: 'Department of Computer Science, Università di Esempio',
  location: 'Milano, IT',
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

export const publications: Publication[] = [
  {
    id: 'hypercredit-2026',
    title: 'HyperCredit: Scalable Credit Assignment via Hypergraph Value Decomposition',
    authors: [ME, 'Laura Bianchi', 'Marco Verdi', 'Elena Conti'],
    highlightAuthor: ME,
    venue: 'International Conference on Learning Representations',
    venueShort: 'ICLR 2026',
    venueType: 'conference',
    year: 2026,
    abstract:
      'Value decomposition methods struggle when agent interactions are higher-order and ' +
      'sparse. We introduce HyperCredit, which factorises the joint action-value over a ' +
      'learned hypergraph whose hyperedges capture dynamic agent coalitions. HyperCredit ' +
      'satisfies the IGM principle, scales linearly with team size, and outperforms QMIX ' +
      'and QPLEX on SMACv2 and Google Research Football with up to 3× better sample efficiency.',
    tags: ['MARL', 'Cooperative', 'Credit Assignment'],
    links: {
      arxiv: 'https://arxiv.org/abs/2601.00001',
      github: 'https://github.com/your-handle/hypercredit',
      project: 'https://your-site.dev/hypercredit',
    },
    bibtex: `@inproceedings{ottiglio2026hypercredit,
  title     = {HyperCredit: Scalable Credit Assignment via Hypergraph Value Decomposition},
  author    = {Ottiglio, Gabriele and Bianchi, Laura and Verdi, Marco and Conti, Elena},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2026},
  url       = {https://arxiv.org/abs/2601.00001}
}`,
    tldr: 'Value decomposition over learned hypergraphs: linear scaling, 3× sample efficiency.',
    contributions: [
      'A hypergraph factorisation of the joint Q-function that provably satisfies IGM.',
      'A differentiable coalition-discovery module that learns hyperedges online.',
      'State-of-the-art results on SMACv2 and Google Research Football with up to 27 agents.',
    ],
    results: [
      { label: 'SMACv2 win rate', value: '+11.4%' },
      { label: 'Sample efficiency', value: '3.1×' },
      { label: 'Max agents', value: '27' },
    ],
    featured: true,
  },
  {
    id: 'whisper-2025',
    title: 'Learning When to Whisper: Bandwidth-Aware Emergent Communication in Partially Observable MARL',
    authors: ['Laura Bianchi', ME, 'Marco Verdi'],
    highlightAuthor: ME,
    venue: 'Advances in Neural Information Processing Systems',
    venueShort: 'NeurIPS 2025',
    venueType: 'conference',
    year: 2025,
    abstract:
      'Communication between agents is costly in real deployments. We propose a gated ' +
      'message-passing architecture in which agents learn both what to send and when to ' +
      'stay silent, regularised by an information-bottleneck objective. On predator-prey, ' +
      'traffic junction and multi-robot coverage tasks, our method matches full-communication ' +
      'baselines while transmitting 72% fewer messages.',
    tags: ['MARL', 'Communication', 'Cooperative'],
    links: {
      arxiv: 'https://arxiv.org/abs/2505.00002',
      github: 'https://github.com/your-handle/learning-to-whisper',
      video: 'https://youtu.be/placeholder',
    },
    bibtex: `@inproceedings{bianchi2025whisper,
  title     = {Learning When to Whisper: Bandwidth-Aware Emergent Communication in Partially Observable {MARL}},
  author    = {Bianchi, Laura and Ottiglio, Gabriele and Verdi, Marco},
  booktitle = {Advances in Neural Information Processing Systems (NeurIPS)},
  year      = {2025},
  url       = {https://arxiv.org/abs/2505.00002}
}`,
    tldr: 'Agents learn what to say and when to stay silent: 72% fewer messages, same reward.',
    contributions: [
      'A gated message-passing architecture with a learned "speak / stay silent" decision.',
      'An information-bottleneck regulariser that trades bandwidth for return.',
      'Evaluation on predator-prey, traffic junction and multi-robot coverage.',
    ],
    results: [
      { label: 'Messages sent', value: '−72%' },
      { label: 'Return vs full comm.', value: '99.2%' },
    ],
    featured: true,
    award: 'Spotlight',
  },
  {
    id: 'nash-offline-2025',
    title: 'Pessimistic Nash Learning from Offline Multi-Agent Data',
    authors: [ME, 'Andrea Galli', 'Elena Conti'],
    highlightAuthor: ME,
    venue: 'International Conference on Machine Learning',
    venueShort: 'ICML 2025',
    venueType: 'conference',
    year: 2025,
    abstract:
      'We study learning approximate Nash equilibria in two-player zero-sum Markov games from ' +
      'a fixed dataset. We derive a pessimistic value iteration scheme with unilateral coverage ' +
      'guarantees and a practical deep variant that is robust to dataset shift, outperforming ' +
      'naive offline self-play on Leduc poker and competitive MPE benchmarks.',
    tags: ['MARL', 'Competitive', 'Offline RL', 'Game Theory'],
    links: {
      arxiv: 'https://arxiv.org/abs/2502.00003',
      github: 'https://github.com/your-handle/pessimistic-nash',
    },
    bibtex: `@inproceedings{ottiglio2025pessimistic,
  title     = {Pessimistic Nash Learning from Offline Multi-Agent Data},
  author    = {Ottiglio, Gabriele and Galli, Andrea and Conti, Elena},
  booktitle = {Proceedings of the 42nd International Conference on Machine Learning (ICML)},
  year      = {2025},
  url       = {https://arxiv.org/abs/2502.00003}
}`,
  },
  {
    id: 'swarm-sim2real-2024',
    title: 'Sim-to-Real Transfer of Decentralised Swarm Policies with Domain-Randomised Self-Play',
    authors: ['Marco Verdi', ME, 'Laura Bianchi'],
    highlightAuthor: ME,
    venue: 'CoRL Workshop on Multi-Robot Learning',
    venueShort: 'CoRL-W 2024',
    venueType: 'workshop',
    year: 2024,
    abstract:
      'We train decentralised quadrotor swarm policies entirely in simulation with domain-' +
      'randomised self-play and deploy them zero-shot on 8 Crazyflie drones, achieving 94% ' +
      'formation-keeping success under wind disturbances.',
    tags: ['MARL', 'Robotics', 'Cooperative'],
    links: {
      arxiv: 'https://arxiv.org/abs/2410.00004',
      video: 'https://youtu.be/placeholder2',
    },
    bibtex: `@inproceedings{verdi2024swarm,
  title     = {Sim-to-Real Transfer of Decentralised Swarm Policies with Domain-Randomised Self-Play},
  author    = {Verdi, Marco and Ottiglio, Gabriele and Bianchi, Laura},
  booktitle = {CoRL Workshop on Multi-Robot Learning},
  year      = {2024},
  url       = {https://arxiv.org/abs/2410.00004}
}`,
  },
  {
    id: 'contrastive-world-2024',
    title: 'Contrastive World Models for Sample-Efficient Agent Modelling',
    authors: [ME, 'Elena Conti'],
    highlightAuthor: ME,
    venue: 'arXiv preprint',
    venueShort: 'arXiv 2024',
    venueType: 'preprint',
    year: 2024,
    abstract:
      'We learn latent world models that explicitly represent other agents via a contrastive ' +
      'objective over trajectory segments, improving opponent modelling and enabling 2× faster ' +
      'adaptation to unseen partners in ad-hoc teamwork.',
    tags: ['RL', 'Representation Learning', 'MARL'],
    links: {
      arxiv: 'https://arxiv.org/abs/2406.00005',
      github: 'https://github.com/your-handle/contrastive-agent-models',
    },
    bibtex: `@article{ottiglio2024contrastive,
  title   = {Contrastive World Models for Sample-Efficient Agent Modelling},
  author  = {Ottiglio, Gabriele and Conti, Elena},
  journal = {arXiv preprint arXiv:2406.00005},
  year    = {2024}
}`,
  },
];

export const projects: Project[] = [
  {
    id: 'cyber-arena',
    title: 'Cyber-Arena',
    summary: 'JAX-native, GPU-vectorised MARL benchmark with cooperative and competitive modes.',
    description:
      'A fully JIT-compiled environment suite running 10k+ parallel episodes on a single GPU. ' +
      'Supports configurable team sizes, partial observability and communication channels.',
    stack: ['JAX', 'Flax', 'Python', 'Weights & Biases'],
    tags: ['MARL', 'Cooperative', 'Competitive'],
    status: 'active',
    year: 2026,
    links: { github: 'https://github.com/your-handle/cyber-arena' },
    metrics: [
      { label: 'Steps/sec', value: '42M' },
      { label: 'Envs', value: '14' },
      { label: 'Stars', value: '1.2k' },
    ],
  },
  {
    id: 'marl-zoo',
    title: 'MARL-Zoo',
    summary: 'Clean, single-file reference implementations of modern MARL algorithms.',
    description:
      'Readable PyTorch implementations of IPPO, MAPPO, QMIX, QPLEX and HyperCredit with ' +
      'reproducible configs and tracked baselines.',
    stack: ['PyTorch', 'Hydra', 'PettingZoo'],
    tags: ['MARL', 'RL'],
    status: 'active',
    year: 2025,
    links: { github: 'https://github.com/your-handle/marl-zoo' },
    metrics: [
      { label: 'Algorithms', value: '9' },
      { label: 'Stars', value: '860' },
    ],
  },
  {
    id: 'swarm-lab',
    title: 'Swarm-Lab',
    summary: 'Sim-to-real pipeline for decentralised drone swarms.',
    description:
      'Isaac Sim training stack with domain randomisation and a ROS 2 bridge for deployment ' +
      'on Crazyflie quadrotors.',
    stack: ['Isaac Sim', 'ROS 2', 'PyTorch', 'C++'],
    tags: ['Robotics', 'MARL'],
    status: 'completed',
    year: 2024,
    links: {
      github: 'https://github.com/your-handle/swarm-lab',
      video: 'https://youtu.be/placeholder2',
    },
    metrics: [{ label: 'Drones', value: '8' }],
  },
  {
    id: 'neural-grid',
    title: 'Neural Grid',
    summary: 'This portfolio: a real-time 3D research hub built with Next.js and React Three Fiber.',
    description:
      'Scroll-driven landing, explorable holographic zones, a live multi-agent demo, a skill matrix game and ' +
      'static paper pages, all driven by a single typed data file.',
    stack: ['Next.js', 'React Three Fiber', 'Three.js', 'Zustand', 'Tailwind'],
    tags: ['MARL'],
    status: 'active',
    year: 2026,
    links: { github: 'https://github.com/your-handle/neural-grid' },
    metrics: [{ label: 'Zones', value: '7' }],
  },
];


export const contacts: Contacts = {
  email: 'your.name@university.edu',
  github: 'https://github.com/your-handle',
  googleScholar: 'https://scholar.google.com/citations?user=XXXXXXX',
  linkedin: 'https://www.linkedin.com/in/your-handle',
  huggingface: 'https://huggingface.co/Gab378',
  x: 'https://x.com/your-handle',
  orcid: 'https://orcid.org/0000-0000-0000-0000',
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
  { date: '2026-11-20', kind: 'paper', text: 'HyperCredit accepted at ICLR 2026.', paperId: 'hypercredit-2026' },
  { date: '2026-10-08', kind: 'talk', text: 'Invited talk on credit assignment at the Example ML Seminar.' },
  { date: '2026-07-15', kind: 'release', text: 'MARL-Zoo v2 is out: 40 environments, JAX backend.', projectId: 'marl-zoo' },
  { date: '2026-06-02', kind: 'event', text: 'Back in Milano after a visit to the Example Robotics Group in Zürich.' },
  { date: '2025-12-04', kind: 'award', text: 'Whisper got a spotlight at NeurIPS 2025.', paperId: 'whisper-2025' },
  { date: '2025-06-10', kind: 'event', text: 'Started a research internship at Example AI Lab, London.' },
];

// ─── Replay degli agenti (mini-player) ───────────────────────────────────────

export const agentReplays: AgentReplay[] = [
  {
    id: 'formation', title: 'Goal-tracking formation', env: 'MPE · spread-v3', agents: 5,
    description: 'Five agents learn to hold a pentagon around a moving target with a single shared reward.',
    src: '/replays/formation.mp4', poster: '/replays/formation.jpg',
    tags: ['MARL', 'Cooperative', 'Credit Assignment'], paperId: 'hypercredit-2026',
  },
  {
    id: 'pursuit', title: 'Pursuit-evasion', env: 'Predator-prey · 2v4', agents: 6,
    description: 'Two learned pursuers (magenta) corner four evaders. Equilibrium found by self-play.',
    src: '/replays/pursuit.mp4', poster: '/replays/pursuit.jpg',
    tags: ['MARL', 'Competitive', 'Game Theory'], paperId: 'nash-offline-2025',
  },
  {
    id: 'comm', title: 'Emergent messaging', env: 'Referential game · 6 agents', agents: 6,
    description: 'Agents learn a discrete protocol: the violet packet is a message the speaker chose to send.',
    src: '/replays/comm.mp4', poster: '/replays/comm.jpg',
    tags: ['MARL', 'Communication'], paperId: 'whisper-2025',
  },
  {
    id: 'swarm', title: 'Swarm coverage', env: 'Swarm-Lab · 26 drones', agents: 26,
    description: 'Decentralised flocking that follows a moving region of interest. GIF example.',
    src: '/replays/swarm.gif', poster: '/replays/swarm.jpg',
    tags: ['MARL', 'Robotics'], projectId: 'swarm-lab',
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
    evidence: { papers: ['whisper-2025'], projects: ['marl-zoo'] },
  },
  {
    id: 'value', tree: 'rl', codename: 'Q-LEDGER', name: 'Value-Based RL',
    description: 'DQN family, distributional critics, target networks.',
    flavor: 'Every action has a price. I keep the books.',
    level: 2, max: 2, col: 0, row: 0,
    evidence: { projects: ['marl-zoo'] },
  },
  {
    id: 'mbrl', tree: 'rl', codename: 'DREAM_ENGINE', name: 'Model-Based RL',
    description: 'Latent world models and planning in imagination.',
    flavor: 'Simulate a thousand futures before breakfast.',
    level: 2, max: 3, major: true, col: 1, row: 1, parents: ['pg'],
    evidence: { papers: ['contrastive-world-2024'] },
  },
  {
    id: 'offline', tree: 'rl', codename: 'COLD_STORAGE', name: 'Offline RL',
    description: 'Pessimism, conservative critics, learning from fixed datasets.',
    flavor: 'No new data. No problem. Trust nothing out of distribution.',
    level: 1, max: 2, col: 2, row: 1, parents: ['pg'],
    evidence: { papers: ['nash-offline-2025'] },
  },
  {
    id: 'explore', tree: 'rl', codename: 'CURIOSITY_DRIVE', name: 'Exploration',
    description: 'Intrinsic motivation and count-based bonuses.',
    flavor: 'The map ends here. Good.',
    level: 1, max: 3, major: true, col: 1, row: 2, parents: ['mbrl'],
    evidence: { papers: ['contrastive-world-2024'], projects: ['cyber-arena'] },
  },
  {
    id: 'theory', tree: 'rl', codename: 'BOUND_BREAKER', name: 'RL Theory',
    description: 'Sample-complexity bounds and concentration arguments.',
    flavor: 'With probability at least 1 − δ, it works.',
    level: 1, max: 2, col: 0, row: 2, parents: ['explore'],
    evidence: { papers: ['nash-offline-2025'] },
  },

  // ── Multi-agent ──
  {
    id: 'ctde', tree: 'marl', codename: 'HIVE_LINK', name: 'CTDE',
    description: 'Centralised training, decentralised execution: MAPPO, QMIX and friends.',
    flavor: 'Train as one mind. Act as many.',
    level: 3, max: 3, major: true, col: 1, row: 0,
    evidence: { papers: ['hypercredit-2026'], projects: ['marl-zoo'] },
  },
  {
    id: 'credit', tree: 'marl', codename: 'BLAME_SPLITTER', name: 'Credit Assignment',
    description: 'Value decomposition and counterfactual baselines for large teams.',
    flavor: 'The team won. Who actually did it?',
    level: 3, max: 3, major: true, col: 1, row: 1, parents: ['ctde'],
    evidence: { papers: ['hypercredit-2026'] },
  },
  {
    id: 'comm', tree: 'marl', codename: 'WHISPER_NET', name: 'Emergent Comm.',
    description: 'Learned, bandwidth-aware message passing between agents.',
    flavor: 'They invented a language. It is mostly silence.',
    level: 2, max: 2, col: 0, row: 1, parents: ['ctde'],
    evidence: { papers: ['whisper-2025'] },
  },
  {
    id: 'games', tree: 'marl', codename: 'NASH_GAMBIT', name: 'Game Theory',
    description: 'Nash equilibria, zero-sum Markov games, exploitability.',
    flavor: 'Nobody moves. Everybody loses a little less.',
    level: 1, max: 2, col: 2, row: 1, parents: ['ctde'],
    evidence: { papers: ['nash-offline-2025'] },
  },
  {
    id: 'selfplay', tree: 'marl', codename: 'MIRROR_DUEL', name: 'Self-Play',
    description: 'Population-based training and league play.',
    flavor: 'My toughest opponent is yesterday’s checkpoint.',
    level: 2, max: 3, major: true, col: 1, row: 2, parents: ['credit'],
    evidence: { projects: ['cyber-arena'], papers: ['swarm-sim2real-2024'] },
  },
  {
    id: 'swarm', tree: 'marl', codename: 'SWARM_CALL', name: 'Swarm Sim2Real',
    description: 'Decentralised drone policies deployed on real hardware.',
    flavor: 'Eight drones. One wind gust. Zero crashes.',
    level: 1, max: 1, col: 2, row: 2, parents: ['selfplay'],
    evidence: { papers: ['swarm-sim2real-2024'], projects: ['swarm-lab'] },
  },

  // ── Engineering ──
  {
    id: 'torch', tree: 'eng', codename: 'TORCHBEARER', name: 'PyTorch',
    description: 'Custom training loops, profiling, mixed precision.',
    flavor: 'Autograd is a lifestyle.',
    level: 3, max: 3, major: true, col: 1, row: 0,
    evidence: { projects: ['marl-zoo'], papers: ['hypercredit-2026'] },
  },
  {
    id: 'jax', tree: 'eng', codename: 'VMAP_OVERDRIVE', name: 'JAX / XLA',
    description: 'jit, vmap and pmap for fully vectorised environments.',
    flavor: 'Ten thousand worlds per tick. Compiled.',
    level: 2, max: 3, major: true, col: 1, row: 1, parents: ['torch'],
    evidence: { projects: ['cyber-arena'] },
  },
  {
    id: 'hpc', tree: 'eng', codename: 'CLUSTER_HYMN', name: 'HPC / SLURM',
    description: 'Multi-node sweeps and experiment orchestration.',
    flavor: 'sbatch --array=0-511 and go to sleep.',
    level: 1, max: 2, col: 0, row: 1, parents: ['torch'],
    evidence: { papers: ['hypercredit-2026'], projects: ['cyber-arena'] },
  },
  {
    id: 'ros', tree: 'eng', codename: 'IRON_REFLEX', name: 'ROS 2',
    description: 'Bridging learned policies to real robots.',
    flavor: 'Latency is just another adversary.',
    level: 1, max: 2, col: 2, row: 1, parents: ['torch'],
    evidence: { projects: ['swarm-lab'], papers: ['swarm-sim2real-2024'] },
  },
  {
    id: 'webgl', tree: 'eng', codename: 'NEON_ARCHITECT', name: 'Three.js / R3F',
    description: 'Real-time 3D on the web. You are standing in it.',
    flavor: 'If it does not glow, it is not finished.',
    level: 1, max: 3, major: true, col: 1, row: 2, parents: ['jax'],
    evidence: { projects: ['neural-grid'] },
  },
  {
    id: 'writing', tree: 'eng', codename: 'INK_DAEMON', name: 'Paper Writing',
    description: 'LaTeX, figures that tell the story, rebuttals that land.',
    flavor: 'Reviewer 2 has been neutralised.',
    level: 2, max: 2, col: 0, row: 2, parents: ['hpc'],
    evidence: { papers: ['hypercredit-2026', 'whisper-2025'] },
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
