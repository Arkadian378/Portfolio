import { create } from 'zustand';
import type { Publication } from '@/data/research';

// ─── Tipi ────────────────────────────────────────────────────────────────────

export const ZONES = ['hub', 'publications', 'marl_arena', 'about'] as const;
export type Zone = (typeof ZONES)[number];

export type MarlMode = 'cooperative' | 'competitive';

/** Metadati delle zone condivisi tra HUD (label) e scena 3D (posizioni camera). */
export interface ZoneConfig {
  id: Zone;
  label: string;
  code: string;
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
} as const;

export const ZONE_CONFIG: Record<Zone, ZoneConfig> = {
  hub: {
    id: 'hub',
    label: 'HUB',
    code: '00',
    position: [0, 0, 0],
    cameraPosition: [0, 5, 15],
    cameraTarget: [0, 0.5, 0],
    color: PALETTE.cyan,
  },
  publications: {
    id: 'publications',
    label: 'PUBLICATIONS',
    code: '01',
    position: [-10, 0.5, -6],
    cameraPosition: [-10, 3.8, 3.5],
    cameraTarget: [-10, 1, -6],
    color: PALETTE.cyan,
  },
  marl_arena: {
    id: 'marl_arena',
    label: 'MARL_ARENA',
    code: '02',
    position: [10, 0, -6],
    cameraPosition: [10, 5.5, 2.5],
    cameraTarget: [10, -1, -6],
    color: PALETTE.magenta,
  },
  about: {
    id: 'about',
    label: 'ABOUT / CV',
    code: '03',
    position: [0, 1, -16],
    cameraPosition: [0, 3.8, -6.5],
    cameraTarget: [0, 1.5, -16],
    color: PALETTE.violet,
  },
};

// ─── Store ───────────────────────────────────────────────────────────────────

interface CyberState {
  activeZone: Zone;
  hoveredZone: Zone | null;
  selectedPaper: Publication | null;
  isClassicMode: boolean;
  marlMode: MarlMode;
}

interface CyberActions {
  setActiveZone: (zone: Zone) => void;
  setHoveredZone: (zone: Zone | null) => void;
  selectPaper: (paper: Publication) => void;
  closePaper: () => void;
  setClassicMode: (value: boolean) => void;
  toggleClassicMode: () => void;
  setMarlMode: (mode: MarlMode) => void;
  toggleMarlMode: () => void;
  reset: () => void;
}

export type CyberStore = CyberState & CyberActions;

const initialState: CyberState = {
  activeZone: 'hub',
  hoveredZone: null,
  selectedPaper: null,
  isClassicMode: false,
  marlMode: 'cooperative',
};

export const useCyberStore = create<CyberStore>()((set) => ({
  ...initialState,

  // Cambiare zona chiude sempre il pannello del paper aperto.
  setActiveZone: (zone) => set({ activeZone: zone, selectedPaper: null }),
  setHoveredZone: (zone) => set({ hoveredZone: zone }),

  // Selezionare un paper porta automaticamente la camera sul terminale.
  selectPaper: (paper) => set({ selectedPaper: paper, activeZone: 'publications' }),
  closePaper: () => set({ selectedPaper: null }),

  setClassicMode: (value) => set({ isClassicMode: value, selectedPaper: null, hoveredZone: null }),
  toggleClassicMode: () =>
    set((s) => ({ isClassicMode: !s.isClassicMode, selectedPaper: null, hoveredZone: null })),

  setMarlMode: (mode) => set({ marlMode: mode }),
  toggleMarlMode: () =>
    set((s) => ({ marlMode: s.marlMode === 'cooperative' ? 'competitive' : 'cooperative' })),

  reset: () => set(initialState),
}));

/*
 * Nota performance: nei componenti 3D usa sempre selettori granulari,
 *   const marlMode = useCyberStore((s) => s.marlMode);
 * e dentro useFrame leggi lo stato senza re-render:
 *   useCyberStore.getState().activeZone
 */
