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
│   └── page.tsx            # Client: dynamic(Scene/HUD, ssr:false) + switch Classic
├── data/
│   └── research.ts         # Unica fonte dati: bio, pubblicazioni, progetti, contatti
├── store/
│   └── useCyberStore.ts    # Zustand: activeZone, selectedPaper, isClassicMode, marlMode + ZONE_CONFIG
└── components/
    ├── canvas/
    │   ├── Scene.tsx       # Canvas, fog, griglia infinita, Bloom/Vignette, CameraRig (lerp)
    │   ├── CyberZones.tsx  # 4 isole olografiche cliccabili + hover
    │       (CameraRig, Drone, ecc. sono sottocomponenti interni)
    ├── hud/
    │   ├── HudOverlay.tsx  # Nav zone, [ CLASSIC_TEXT_MODE ], controlli MARL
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
