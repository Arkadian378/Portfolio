import { create } from 'zustand';
import { agentReplays, type Project, type Publication } from '@/data/research';

// ─── Tipi ────────────────────────────────────────────────────────────────────

export const ZONES = ['hub', 'publications', 'projects', 'replays', 'collab', 'skills', 'about'] as const;
export type Zone = (typeof ZONES)[number];

export const isZone = (v: string): v is Zone => (ZONES as readonly string[]).includes(v);

/** Zona da un #hash, con i vecchi link (#marl_arena → #replays) ancora validi. */
export const zoneFromHash = (hash: string): Zone | null => {
  const h = hash.replace(/^#/, '');
  if (h === 'marl_arena') return 'replays';
  return isZone(h) ? h : null;
};

/** 'landing' = intro a scroll sopra la griglia · 'grid' = navigazione libera tra le zone. */
export type Phase = 'landing' | 'grid';

/** Metadati delle zone condivisi tra HUD (label) e scena 3D (posizioni camera). */
export interface ZoneConfig {
  id: Zone;
  label: string;
  code: string;
  description: string;
  /** Posizione dell'isola olografica nello spazio. */
  position: [number, number, number];
  /** Dove si posiziona la camera quando la zona è attiva. */
  cameraPosition: [number, number, number];
  /** Punto che la camera guarda (lookAt). */
  cameraTarget: [number, number, number];
  color: string;
}

export const PALETTE = {
  bg: '#05050A',
  cyan: '#00F0FF',
  magenta: '#FF0055',
  violet: '#7000FF',
  violetLight: '#A970FF',
} as const;

export const ZONE_CONFIG: Record<Zone, ZoneConfig> = {
  hub: {
    id: 'hub',
    label: 'HUB',
    code: '00',
    description: 'Neural core · overview',
    position: [0, 0, 0],
    cameraPosition: [0, 5, 15],
    cameraTarget: [0, 0.5, 0],
    color: PALETTE.cyan,
  },
  publications: {
    id: 'publications',
    label: 'PUBLICATIONS',
    code: '01',
    description: 'Research archive terminal',
    position: [-12, 0.5, -5],
    cameraPosition: [-12, 3.8, 4.5],
    cameraTarget: [-12, 1, -5],
    color: PALETTE.cyan,
  },
  projects: {
    id: 'projects',
    label: 'PROJECTS',
    code: '02',
    description: 'Open-source monoliths',
    position: [-7, 0, -18],
    cameraPosition: [-7, 4.2, -8],
    cameraTarget: [-7, 1.5, -18],
    color: PALETTE.violetLight,
  },
  replays: {
    id: 'replays',
    label: 'REPLAYS',
    code: '03',
    description: 'Agent footage · mini-player',
    position: [12, 0, -5],
    cameraPosition: [11.2, 3, 5.2],
    cameraTarget: [12.6, 1.3, -5],
    color: PALETTE.magenta,
  },
  collab: {
    id: 'collab',
    label: 'COLLAB_NET',
    code: '04',
    description: 'Co-author network',
    position: [0, 1.5, -30],
    cameraPosition: [0, 5, -19],
    cameraTarget: [0, 1.8, -30],
    color: PALETTE.cyan,
  },
  skills: {
    id: 'skills',
    label: 'SKILLS',
    code: '05',
    description: 'Skill matrix · guess my build',
    position: [-20, 0.5, -14],
    cameraPosition: [-20, 4.5, -4.5],
    cameraTarget: [-20, 1.2, -14],
    color: '#F5C542',
  },
  about: {
    id: 'about',
    label: 'ABOUT / CV',
    code: '06',
    description: 'Identity file · contacts',
    position: [7, 1, -18],
    cameraPosition: [7, 3.8, -8.5],
    cameraTarget: [7, 1.5, -18],
    color: PALETTE.violet,
  },
};

/**
 * Progresso dello scroll della landing (0 → 1).
 * Oggetto mutabile e NON reattivo: viene scritto dallo scroll listener e letto in useFrame,
 * così lo scroll non causa nessun re-render React.
 */
export const landingScroll = { progress: 0 };

/**
 * Input di orbita della camera in modalità griglia (drag + rotella), anch'esso non reattivo.
 * theta/phi = rotazione attorno alla zona (radianti), zoom = moltiplicatore della distanza.
 * Le velocità danno l'inerzia quando si rilascia il mouse.
 */
export const cameraInput = {
  dragging: false,
  theta: 0,
  phi: 0,
  zoom: 1,
  vTheta: 0,
  vPhi: 0,
  /** Pixel percorsi dall'ultimo pointerdown: serve a distinguere click e drag. */
  dragDistance: 0,
};

export const ORBIT_LIMITS = {
  theta: 1.25, // ~72° a destra/sinistra
  phiMin: -0.45,
  phiMax: 0.55,
  zoomMin: 0.6,
  zoomMax: 1.8,
} as const;

/** Riporta la camera alla vista "di default" della zona. */
export const resetOrbit = () => {
  cameraInput.theta = 0;
  cameraInput.phi = 0;
  cameraInput.zoom = 1;
  cameraInput.vTheta = 0;
  cameraInput.vPhi = 0;
};

/** True se l'ultimo gesto era un trascinamento (quindi il click va ignorato). */
export const wasDrag = () => cameraInput.dragDistance > 6;

// ─── Store ───────────────────────────────────────────────────────────────────

interface CyberState {
  phase: Phase;
  activeZone: Zone;
  hoveredZone: Zone | null;
  selectedPaper: Publication | null;
  selectedProject: Project | null;
  isClassicMode: boolean;
  /** Clip selezionata nel mini-player (id di agentReplays). */
  activeReplay: string;
  /** Coautore evidenziato nel grafo delle collaborazioni. */
  selectedAuthor: string | null;
  paletteOpen: boolean;
  soundEnabled: boolean;
  /** Schermata skill matrix aperta (e in quale modalità). */
  skillMatrix: null | 'explore' | 'guess';
}

interface CyberActions {
  enterGrid: (zone?: Zone) => void;
  exitToLanding: () => void;
  setActiveZone: (zone: Zone) => void;
  nextZone: (dir: 1 | -1) => void;
  setHoveredZone: (zone: Zone | null) => void;
  selectPaper: (paper: Publication) => void;
  closePaper: () => void;
  selectProject: (project: Project) => void;
  closeProject: () => void;
  setClassicMode: (value: boolean) => void;
  toggleClassicMode: () => void;
  /** Seleziona una clip; con openZone porta anche la camera sulla zona REPLAYS. */
  playReplay: (id: string, openZone?: boolean) => void;
  selectAuthor: (name: string | null) => void;
  setPaletteOpen: (open: boolean) => void;
  toggleSound: () => void;
  openSkillMatrix: (mode: 'explore' | 'guess') => void;
  closeSkillMatrix: () => void;
  reset: () => void;
}

export type CyberStore = CyberState & CyberActions;

const initialState: CyberState = {
  phase: 'landing',
  activeZone: 'hub',
  hoveredZone: null,
  selectedPaper: null,
  selectedProject: null,
  isClassicMode: false,
  activeReplay: agentReplays[0]?.id ?? '',
  selectedAuthor: null,
  paletteOpen: false,
  soundEnabled: true,
  skillMatrix: null,
};

const closed = { selectedPaper: null, selectedProject: null } as const;

export const useCyberStore = create<CyberStore>()((set) => ({
  ...initialState,

  enterGrid: (zone = 'hub') => set({ phase: 'grid', activeZone: zone, skillMatrix: null, ...closed }),
  exitToLanding: () => set({ phase: 'landing', activeZone: 'hub', hoveredZone: null, skillMatrix: null, ...closed }),

  // Cambiare zona chiude i pannelli aperti; cliccare un'isola dalla landing entra nella griglia.
  setActiveZone: (zone) => set({ activeZone: zone, phase: 'grid', skillMatrix: null, ...closed }),
  nextZone: (dir) =>
    set((s) => {
      const i = ZONES.indexOf(s.activeZone);
      return { activeZone: ZONES[(i + dir + ZONES.length) % ZONES.length], ...closed };
    }),
  setHoveredZone: (zone) => set({ hoveredZone: zone }),

  // Selezionare un paper/progetto porta la camera sulla zona corrispondente.
  selectPaper: (paper) => set({ selectedPaper: paper, selectedProject: null, activeZone: 'publications', phase: 'grid' }),
  closePaper: () => set({ selectedPaper: null }),
  selectProject: (project) => set({ selectedProject: project, selectedPaper: null, activeZone: 'projects', phase: 'grid' }),
  closeProject: () => set({ selectedProject: null }),

  setClassicMode: (value) => set({ isClassicMode: value, hoveredZone: null, ...closed }),
  toggleClassicMode: () => set((s) => ({ isClassicMode: !s.isClassicMode, hoveredZone: null, ...closed })),

  playReplay: (id, openZone = false) =>
    set(openZone ? { activeReplay: id, activeZone: 'replays', phase: 'grid', skillMatrix: null, ...closed } : { activeReplay: id }),

  selectAuthor: (name) => set({ selectedAuthor: name }),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
  toggleSound: () =>
    set((s) => {
      const soundEnabled = !s.soundEnabled;
      try {
        localStorage.setItem('ng-sound', soundEnabled ? '1' : '0');
      } catch {}
      return { soundEnabled };
    }),

  openSkillMatrix: (mode) => set({ skillMatrix: mode, activeZone: 'skills', phase: 'grid', ...closed }),
  closeSkillMatrix: () => set({ skillMatrix: null }),

  reset: () => set(initialState),
}));

/*
 * Nota performance: nei componenti 3D usa sempre selettori granulari,
 *   const activeReplay = useCyberStore((s) => s.activeReplay);
 * e dentro useFrame leggi lo stato senza re-render:
 *   useCyberStore.getState().activeZone
 */
