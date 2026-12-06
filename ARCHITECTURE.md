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
│   ├── papers/[id]/page.tsx # Pagina statica per ogni paper (SSG, meta Scholar, JSON-LD, BibTeX)
│   ├── layout.tsx          # Server Component: metadata, font (Inter + JetBrains Mono)
│   ├── globals.css         # Tailwind v4 @theme con la palette cyber-*
│   └── page.tsx            # Client: dynamic(Scene/HUD/Landing, ssr:false) + fasi landing/grid/classic
├── data/
│   └── research.ts         # Unica fonte dati: bio, pubblicazioni, progetti, contatti
├── lib/
│   └── sfx.ts              # Suoni HUD sintetizzati con Web Audio (nessun file audio)
├── store/
│   └── useCyberStore.ts    # Zustand: activeZone, selectedPaper, isClassicMode, marlMode + ZONE_CONFIG
└── components/
    ├── landing/
    │   └── Landing.tsx     # Intro a scroll: menu, 5 sezioni con reveal, rail di avanzamento
    ├── canvas/
    │   ├── Scene.tsx       # Canvas, fog dinamica, griglia, Bloom/Vignette, CameraRig (spline in landing, lerp in grid)
    │   ├── CollabNetwork.tsx # Grafo 3D dei coautori (zona collab), calcolato da research.ts
    │   ├── NeuralNetwork.tsx # Rete neurale 3D con impulsi, attraversata dalla camera durante la landing
    │   ├── CyberZones.tsx  # Isole olografiche cliccabili (hub, publications, projects, replays, collab, skills, about)
    │       (CameraRig, Drone, ecc. sono sottocomponenti interni)
    ├── hud/
    │   ├── HudOverlay.tsx  # Nav zone + frecce, minimappa, breadcrumb, pannelli zona, telemetria MARL, #hash
    │   ├── Chronicle.tsx   # NewsFeed (hub), NewsTicker (barra in basso), Timeline (about)
    │   ├── Modals.tsx      # PaperModal (Copy BibTeX, prev/next) e ProjectModal
    │   ├── CyberCursor.tsx # Mirino HUD custom (si aggancia a isole e bottoni, croce durante il drag)
    │   ├── primitives.tsx  # HoloPanel, SectionTitle, ScrambleText, CountUp
    │       (PaperModal con Copy BibTeX è dentro HudOverlay)
    ├── replays/
    │   └── ReplayPlayer.tsx   # Mini-player video/GIF degli agenti, playlist, modalità cinema (Esc)
    ├── skills/
    │   ├── SkillMatrix.tsx    # Skill tree olografico (tilt 3D) + minigioco "Guess my build" con SYNC %
    │   └── SkillArt.tsx       # 18 illustrazioni SVG originali (una per skill, chiave = id della skill)
    ├── system/
    │   ├── CommandPalette.tsx # Ctrl/⌘+K: zone, paper, progetti, coautori, azioni (fuzzy search)
    │   └── SoundManager.tsx   # Collega eventi UI/store ai suoni, preferenza mute in localStorage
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

## Telefono (< 768px)

HUD dedicato: header compatto, scena nella metà alta, bottom sheet a 3 altezze (tap o swipe
sulla maniglia) e tab bar con le 6 zone. La camera si allontana e si inclina per tenere l'isola
sopra al pannello. Le etichette 3D delle zone sono nascoste (il nome è nell'header).

## Nota sui link verso /papers

Dalla scena 3D si usa `<a href>` e non `<Link>`: la navigazione completa smonta il Canvas
in modo pulito (con la navigazione client i portali `<Html>` di drei lanciano un errore di removeChild).

## Skill matrix

Dati in `research.ts` (`skillTrees`, `skills`): ogni nodo ha nome in codice, frase, livello reale,
massimo, posizione (col/riga), prerequisiti (`parents`) e prove obbligatorie (`evidence` → paper/progetti).
L'illustrazione si sceglie per `id` in `SkillArt.tsx`: per una skill nuova aggiungi un motivo in `MOTIFS`.
Minigioco: il visitatore ha gli stessi punti della build reale; SYNC % = 1 − errore / (2 × punti).

## Replays, news e timeline

Tutto in `research.ts`:
- `agentReplays`: clip del mini-player (zona 03 REPLAYS, ha sostituito l'arena MARL; `/#marl_arena` porta lì).
  Metti i file in `public/replays/` e indica `src` (mp4/webm consigliati, anche gif) e `poster` (jpg).
  La clip attiva viene proiettata anche sullo schermo 3D dell'isola (le gif mostrano solo il poster).
  Per convertire una gif: `ffmpeg -i run.gif -movflags +faststart -pix_fmt yuv420p run.mp4`.
- `news`: data ISO, tipo (paper/talk/award/release/event), testo, e facoltativi `paperId`/`projectId`/`link`.
  Si ordinano da sole; compaiono nell'hub, nel ticker in basso (desktop), nella command palette e nella vista classica.
- `timeline`: tappe con `start`/`end` ('YYYY' o 'YYYY-MM', `end: 'present'` se in corso) e `kind`
  (education/lab/conference/award/teaching). Compare nel pannello ABOUT e nella vista classica.

## Paper e progetti

`publications` e `projects` in `research.ts` vengono dai repo di github.com/Arkadian378.
Stato dei paper: `venueType` = `preprint`, `in-progress` (badge WIP) o `planned` (badge PLANNED);
quando un paper esce, cambia `venueType` in `conference`/`journal`, aggiorna `venue`, `venueShort` e il BibTeX.
Stato dei progetti: `active`, `completed`, `archived` o `planned`.
I titoli di RAVEN, MARL to Lie, TopoZero, CLEA e CardistryGym sono titoli di lavoro: cambiali liberamente.
