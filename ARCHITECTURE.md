# Neural Grid / Cyber-Arena — Architettura

## Setup (versioni verificate su npm il 4 dic 2026, build OK)

```bash
npx create-next-app@16.5.0 neural-grid --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd neural-grid
npm install three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9 @react-three/postprocessing@3.2.2 postprocessing@6.39.6 zustand@5.1.0 lucide-react@1.87.0
npm install -D @types/three@0.187.0
```

Compatibilità: next 16.5.0 + react/react-dom 19.3.1 (installati da create-next-app);
R3F 9.8.2 richiede react >=19 <19.4; postprocessing 6.39.6 richiede three <0.188 → three resta a 0.187.0.

## Cartelle

```
src/
├── app/
│   ├── layout.tsx          # Server Component: metadata, font (Inter + JetBrains Mono)
│   ├── globals.css         # Tailwind v4 @theme con la palette cyber-*
│   └── page.tsx            # Client: dynamic(Scene/HUD/Landing, ssr:false) + fasi landing/grid/classic
├── data/
│   └── research.ts         # Unica fonte dati: bio, pubblicazioni, progetti, contatti
├── store/
│   └── useCyberStore.ts    # Zustand: activeZone, selectedPaper, isClassicMode, marlMode + ZONE_CONFIG
└── components/
    ├── landing/
    │   └── Landing.tsx     # Intro a scroll: menu, 5 sezioni con reveal, rail di avanzamento
    ├── canvas/
    │   ├── Scene.tsx       # Canvas, fog dinamica, griglia, Bloom/Vignette, CameraRig (spline in landing, lerp in grid)
    │   ├── NeuralNetwork.tsx # Rete neurale 3D con impulsi, attraversata dalla camera durante la landing
    │   ├── CyberZones.tsx  # 5 isole olografiche cliccabili (hub, publications, projects, marl_arena, about)
    │       (CameraRig, Drone, ecc. sono sottocomponenti interni)
    ├── hud/
    │   ├── HudOverlay.tsx  # Nav zone + frecce, minimappa, breadcrumb, pannelli zona, telemetria MARL, #hash
    │   ├── Modals.tsx      # PaperModal (Copy BibTeX, prev/next) e ProjectModal
    │   ├── CyberCursor.tsx # Mirino HUD custom (si aggancia a isole e bottoni, croce durante il drag)
    │   ├── primitives.tsx  # HoloPanel, SectionTitle, ScrambleText, CountUp
    │       (PaperModal con Copy BibTeX è dentro HudOverlay)
    └── classic/
        └── ClassicView.tsx # Vista accademica accessibile e stampabile
```

## Flusso dati

- `research.ts` → letto da CyberZones, HudOverlay/PaperModal e ClassicView.
- `useCyberStore` → l'HUD scrive (zona, paper, modalità), la scena legge.
  Dentro `useFrame` usare `useCyberStore.getState()` per non causare re-render.
- `ZONE_CONFIG` nello store definisce posizione isola + camera per zona:
  CameraRig fa lerp di posizione e target verso `ZONE_CONFIG[activeZone]`.

## Note

- `dynamic(..., { ssr: false })` funziona solo in Client Component: per questo page.tsx ha `'use client'`.
- Fallback automatico alla Classic view se manca WebGL o con `prefers-reduced-motion`.
- La scena 3D resta montata quando si passa alla Classic view (frameloop "never"): ritorno istantaneo, zero GPU.

## Flusso landing → griglia

1. `phase: 'landing'`: Landing scrive `landingScroll.progress` (0→1, oggetto non reattivo).
2. CameraRig legge il progresso in `useFrame` e segue una CatmullRom spline: spazio → rete neurale → hub.
3. "ENTER THE GRID", "SKIP_INTRO", un'isola o una card → `enterGrid(zone)` → `phase: 'grid'`, compare l'HUD.
4. EXIT / ROOT nel breadcrumb → `exitToLanding()`: si torna in cima e la camera rivola nello spazio.
5. Link diretti: `/#publications`, `/#projects`, … saltano l'intro.

## Controlli camera nella griglia

- Drag: orbita attorno alla zona attiva, con inerzia al rilascio (limiti in `ORBIT_LIMITS`).
- Rotella: zoom. Doppio click o ⟲ nella nav: reset della vista.
- `cameraInput` (store) è non reattivo; `wasDrag()` evita che un trascinamento venga letto come click su un'isola.

## Aprire il dev server dal telefono

`npm run dev -- -H 0.0.0.0` e poi `http://IP-DEL-PC:3000` dal telefono (stessa Wi-Fi).
`allowedDevOrigins` in `next.config.ts` autorizza gli IP di rete locale: senza, Next 16 blocca
le risorse di sviluppo e la pagina resta ferma sul loader. L'avviso "connessione non sicura"
è normale su http in rete locale.
