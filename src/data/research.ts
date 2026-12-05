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

export interface TimelineEntry {
  period: string;
  role: string;
  institution: string;
  location: string;
  description?: string;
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
  education: TimelineEntry[];
  experience: TimelineEntry[];
  cvUrl: string;
  avatarUrl?: string;
}

export interface Contacts {
  email: string;
  github: string;
  googleScholar: string;
  linkedin?: string;
  x?: string;
  orcid?: string;
  website?: string;
}

export type SkillTreeId = 'rl' | 'marl' | 'eng';

export interface Skill {
  id: string;
  tree: SkillTreeId;
  name: string;
  description: string;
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
  /** Nome di un'icona lucide-react (vedi SkillMatrix.tsx). */
  icon: string;
  /** Prove concrete della skill: id di pubblicazioni e progetti. */
  evidence?: { papers?: string[]; projects?: string[] };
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
  education: [
    {
      period: '2023 — present',
      role: 'PhD in Computer Science',
      institution: 'Università di Esempio',
      location: 'Milano, IT',
      description: 'Thesis: Scalable credit assignment for large cooperative agent teams.',
    },
    {
      period: '2021 — 2023',
      role: 'MSc in Artificial Intelligence',
      institution: 'Politecnico di Esempio',
      location: 'Torino, IT',
      description: '110/110 cum laude. Thesis on graph-based communication in MARL.',
    },
  ],
  experience: [
    {
      period: 'Summer 2025',
      role: 'Research Intern — Multi-Agent Systems',
      institution: 'Example AI Lab',
      location: 'London, UK',
      description: 'Large-scale self-play for mixed cooperative-competitive environments.',
    },
    {
      period: '2023 — present',
      role: 'Teaching Assistant — Reinforcement Learning',
      institution: 'Università di Esempio',
      location: 'Milano, IT',
    },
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
];

export const contacts: Contacts = {
  email: 'your.name@university.edu',
  github: 'https://github.com/your-handle',
  googleScholar: 'https://scholar.google.com/citations?user=XXXXXXX',
  linkedin: 'https://www.linkedin.com/in/your-handle',
  x: 'https://x.com/your-handle',
  orcid: 'https://orcid.org/0000-0000-0000-0000',
};

// ─── Skill matrix ────────────────────────────────────────────────────────────

export const skillTrees: SkillTree[] = [
  { id: 'rl', label: 'RL_CORE', attribute: 'REINFORCEMENT LEARNING' },
  { id: 'marl', label: 'MULTI_AGENT', attribute: 'MULTI-AGENT SYSTEMS' },
  { id: 'eng', label: 'ENGINEERING', attribute: 'RESEARCH ENGINEERING' },
];

export const skills: Skill[] = [
  // RL core
  { id: 'pg', tree: 'rl', name: 'Policy Gradients', description: 'PPO, A2C, SAC: from derivations to stable large-batch training.', level: 3, max: 3, major: true, col: 1, row: 0, icon: 'TrendingUp' },
  { id: 'value', tree: 'rl', name: 'Value-Based RL', description: 'DQN family, distributional critics, target networks.', level: 2, max: 2, col: 0, row: 0, icon: 'Sigma' },
  { id: 'mbrl', tree: 'rl', name: 'Model-Based RL', description: 'Latent world models and planning in imagination.', level: 2, max: 3, major: true, col: 1, row: 1, parents: ['pg'], icon: 'Globe', evidence: { papers: ['contrastive-world-2024'] } },
  { id: 'offline', tree: 'rl', name: 'Offline RL', description: 'Pessimism, conservative critics, learning from fixed datasets.', level: 1, max: 2, col: 2, row: 1, parents: ['pg'], icon: 'Database', evidence: { papers: ['nash-offline-2025'] } },
  { id: 'explore', tree: 'rl', name: 'Exploration', description: 'Intrinsic motivation and count-based bonuses.', level: 1, max: 3, major: true, col: 1, row: 2, parents: ['mbrl'], icon: 'Compass' },
  { id: 'theory', tree: 'rl', name: 'RL Theory', description: 'Sample-complexity bounds and concentration arguments.', level: 1, max: 2, col: 0, row: 2, parents: ['explore'], icon: 'Infinity' },

  // Multi-agent
  { id: 'ctde', tree: 'marl', name: 'CTDE', description: 'Centralised training, decentralised execution: MAPPO, QMIX and friends.', level: 3, max: 3, major: true, col: 1, row: 0, icon: 'Network', evidence: { projects: ['marl-zoo'] } },
  { id: 'credit', tree: 'marl', name: 'Credit Assignment', description: 'Value decomposition and counterfactual baselines for large teams.', level: 3, max: 3, major: true, col: 1, row: 1, parents: ['ctde'], icon: 'Split', evidence: { papers: ['hypercredit-2026'] } },
  { id: 'comm', tree: 'marl', name: 'Emergent Comm.', description: 'Learned, bandwidth-aware message passing between agents.', level: 2, max: 2, col: 0, row: 1, parents: ['ctde'], icon: 'Radio', evidence: { papers: ['whisper-2025'] } },
  { id: 'games', tree: 'marl', name: 'Game Theory', description: 'Nash equilibria, zero-sum Markov games, exploitability.', level: 1, max: 2, col: 2, row: 1, parents: ['ctde'], icon: 'Swords', evidence: { papers: ['nash-offline-2025'] } },
  { id: 'selfplay', tree: 'marl', name: 'Self-Play', description: 'Population-based training and league play.', level: 2, max: 3, major: true, col: 1, row: 2, parents: ['credit'], icon: 'Repeat', evidence: { projects: ['cyber-arena'] } },
  { id: 'swarm', tree: 'marl', name: 'Swarm Sim2Real', description: 'Decentralised drone policies deployed on real hardware.', level: 1, max: 1, col: 2, row: 2, parents: ['selfplay'], icon: 'Plane', evidence: { papers: ['swarm-sim2real-2024'], projects: ['swarm-lab'] } },

  // Engineering
  { id: 'torch', tree: 'eng', name: 'PyTorch', description: 'Custom training loops, profiling, mixed precision.', level: 3, max: 3, major: true, col: 1, row: 0, icon: 'Flame', evidence: { projects: ['marl-zoo'] } },
  { id: 'jax', tree: 'eng', name: 'JAX / XLA', description: 'jit, vmap and pmap for fully vectorised environments.', level: 2, max: 3, major: true, col: 1, row: 1, parents: ['torch'], icon: 'Zap', evidence: { projects: ['cyber-arena'] } },
  { id: 'hpc', tree: 'eng', name: 'HPC / SLURM', description: 'Multi-node sweeps and experiment orchestration.', level: 1, max: 2, col: 0, row: 1, parents: ['torch'], icon: 'Server' },
  { id: 'ros', tree: 'eng', name: 'ROS 2', description: 'Bridging learned policies to real robots.', level: 1, max: 2, col: 2, row: 1, parents: ['torch'], icon: 'Bot', evidence: { projects: ['swarm-lab'] } },
  { id: 'webgl', tree: 'eng', name: 'Three.js / R3F', description: 'You are looking at it.', level: 1, max: 3, major: true, col: 1, row: 2, parents: ['jax'], icon: 'Box' },
  { id: 'writing', tree: 'eng', name: 'Paper Writing', description: 'LaTeX, figures that tell the story, rebuttals that land.', level: 2, max: 2, col: 0, row: 2, parents: ['hpc'], icon: 'PenTool' },
];

export const researchData: ResearchData = { bio, publications, projects, contacts };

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
