'use client';

import { useId, type ReactNode } from 'react';

/**
 * Illustrazioni originali delle skill: line art "incisa" con tratteggio e retino,
 * pensata per stare dentro le cornici della skill matrix. Tutto SVG inline (vettoriale,
 * nitido a ogni zoom, colorabile con `color`). Ogni motivo è disegnato su una griglia 64×64.
 *
 * Nei motivi: `H` = riempimento a tratteggio, `D` = retino a puntini.
 */

type Fills = { H: string; D: string };
type Motif = (f: Fills) => ReactNode;

const MOTIFS: Record<string, Motif> = {
  // ASCENT_PROTOCOL — una cresta di curve di livello scalata da una freccia a gradini
  pg: ({ H }) => (
    <>
      <path d="M6 52 C16 40 22 46 30 34 S44 18 58 12" strokeWidth={0.8} opacity={0.5} />
      <path d="M6 58 C18 48 24 52 32 42 S46 26 58 22" strokeWidth={0.8} opacity={0.35} />
      <path d="M10 50 L10 44 L20 44 L20 36 L30 36 L30 27 L40 27 L40 18" strokeWidth={2.2} />
      <path d="M34 14 L46 14 L46 26" strokeWidth={2.2} />
      <path d="M40 18 L46 14" strokeWidth={2.2} />
      <path d="M10 50 L40 50 L40 27 L30 27 L30 36 L20 36 L20 44 L10 44 Z" fill={H} stroke="none" opacity={0.6} />
      <circle cx="46" cy="14" r="3" fill="currentColor" />
    </>
  ),

  // Q-LEDGER — tabella Q con una cella evidenziata
  value: ({ H }) => (
    <>
      <rect x="10" y="12" width="44" height="40" strokeWidth={1.6} />
      {[22, 32, 42].map((y) => <path key={y} d={`M10 ${y} H54`} strokeWidth={0.8} opacity={0.6} />)}
      {[21, 32, 43].map((x) => <path key={x} d={`M${x} 12 V52`} strokeWidth={0.8} opacity={0.6} />)}
      <rect x="32" y="22" width="11" height="10" fill={H} strokeWidth={2} />
      <path d="M14 8 H50" strokeWidth={0.8} opacity={0.5} />
      <text x="35.5" y="30" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">Q</text>
    </>
  ),

  // DREAM_ENGINE — occhio dentro un globo a reticolo
  mbrl: ({ H, D }) => (
    <>
      <circle cx="32" cy="32" r="22" fill={D} strokeWidth={1.4} />
      <ellipse cx="32" cy="32" rx="10" ry="22" strokeWidth={0.8} opacity={0.6} />
      <ellipse cx="32" cy="32" rx="22" ry="8" strokeWidth={0.8} opacity={0.6} />
      <path d="M14 32 Q32 16 50 32 Q32 48 14 32 Z" fill={H} strokeWidth={1.8} />
      <circle cx="32" cy="32" r="5.5" fill="currentColor" stroke="none" />
      <circle cx="30" cy="30" r="1.5" fill="#000" stroke="none" />
    </>
  ),

  // COLD_STORAGE — dischi di dati impilati sotto uno scudo
  offline: ({ H }) => (
    <>
      {[44, 36, 28].map((y) => (
        <g key={y}>
          <ellipse cx="26" cy={y} rx="14" ry="4.5" fill={y === 28 ? H : 'none'} strokeWidth={1.5} />
          <path d={`M12 ${y} V${y + 7} M40 ${y} V${y + 7}`} strokeWidth={1.5} />
        </g>
      ))}
      <path d="M12 51 Q26 57 40 51" strokeWidth={1.5} />
      <path d="M46 14 L56 18 V28 Q56 36 46 41 Q36 36 36 28 V18 Z" fill={H} strokeWidth={1.8} />
      <path d="M42 27 L45 30 L51 23" strokeWidth={2} />
    </>
  ),

  // CURIOSITY_DRIVE — bussola con sentiero tratteggiato
  explore: ({ H }) => (
    <>
      <circle cx="30" cy="34" r="18" strokeWidth={1.4} />
      <circle cx="30" cy="34" r="13" strokeWidth={0.8} opacity={0.5} strokeDasharray="2 2" />
      <path d="M30 18 L35 34 L30 50 L25 34 Z" fill={H} strokeWidth={1.6} />
      <path d="M30 18 L35 34 L25 34 Z" fill="currentColor" stroke="none" />
      <path d="M14 34 H18 M42 34 H46 M30 14 V16" strokeWidth={1.4} />
      <path d="M44 20 Q52 14 54 6" strokeWidth={1.4} strokeDasharray="2 3" />
      <path d="M51 5 L55 6 L54 10" strokeWidth={1.4} />
    </>
  ),

  // BOUND_BREAKER — simbolo di infinito spezzato tra due parentesi
  theory: ({ H }) => (
    <>
      <path d="M12 14 Q6 32 12 50 M52 14 Q58 32 52 50" strokeWidth={1.8} />
      <path d="M32 32 C26 22 16 22 16 32 C16 42 26 42 32 32 C38 22 48 22 48 32 C48 42 38 42 32 32" fill={H} strokeWidth={2} />
      <path d="M44 16 L50 10 M47 20 L54 16" strokeWidth={1.4} />
      <text x="24" y="58" fontSize="6" fill="currentColor" stroke="none" fontFamily="monospace">1−δ</text>
    </>
  ),

  // HIVE_LINK — una mente centrale collegata a tre agenti
  ctde: ({ H, D }) => (
    <>
      <circle cx="32" cy="17" r="10" fill={D} strokeWidth={1.6} />
      <path d="M26 15 Q32 9 38 15 M27 20 Q32 16 37 20" strokeWidth={1.1} />
      {[14, 32, 50].map((x) => (
        <g key={x}>
          <path d={`M32 27 L${x} 42`} strokeWidth={1} strokeDasharray="2 2" />
          <path d={`M${x - 6} 52 L${x} 42 L${x + 6} 52 Z`} fill={H} strokeWidth={1.5} />
          <circle cx={x} cy="42" r="2" fill="currentColor" stroke="none" />
        </g>
      ))}
    </>
  ),

  // BLAME_SPLITTER — una moneta che si divide in schegge verso tre bersagli
  credit: ({ H }) => (
    <>
      <circle cx="22" cy="32" r="11" fill={H} strokeWidth={1.8} />
      <path d="M22 21 L19 30 L25 34 L22 43" strokeWidth={1.6} />
      <text x="17" y="35" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">R</text>
      {[16, 32, 48].map((y, i) => (
        <g key={y}>
          <path d={`M34 32 Q42 ${y} 48 ${y}`} strokeWidth={1} opacity={0.7} />
          <path d={`M48 ${y - 3} L54 ${y} L48 ${y + 3} Z`} fill={i === 1 ? 'currentColor' : 'none'} strokeWidth={1.4} />
        </g>
      ))}
    </>
  ),

  // WHISPER_NET — due antenne che si scambiano un segnale sottile
  comm: ({ H }) => (
    <>
      {[14, 50].map((x) => (
        <g key={x}>
          <path d={`M${x - 6} 54 L${x} 30 L${x + 6} 54 M${x - 4} 46 H${x + 4} M${x - 2} 38 H${x + 2}`} strokeWidth={1.5} />
          <circle cx={x} cy="27" r="3" fill={H} strokeWidth={1.4} />
        </g>
      ))}
      {[6, 11, 16].map((r) => (
        <path key={r} d={`M${20 + r * 0.4} ${27 - r * 0.5} Q${24 + r * 0.6} 27 ${20 + r * 0.4} ${27 + r * 0.5}`} strokeWidth={1.1} opacity={1 - r / 24} />
      ))}
      <path d="M26 20 Q32 12 38 20" strokeWidth={1} strokeDasharray="1.5 2.5" />
      <circle cx="32" cy="15" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),

  // NASH_GAMBIT — matrice dei payoff con due lame incrociate
  games: ({ H }) => (
    <>
      <rect x="18" y="30" width="28" height="24" strokeWidth={1.3} />
      <path d="M32 30 V54 M18 42 H46" strokeWidth={1} />
      <rect x="32" y="42" width="14" height="12" fill={H} stroke="none" />
      <path d="M12 6 L34 28 M52 6 L30 28" strokeWidth={2} />
      <path d="M10 12 L16 6 M48 6 L54 12" strokeWidth={2} />
      <text x="21" y="39" fontSize="5" fill="currentColor" stroke="none" fontFamily="monospace">1,1</text>
      <text x="35" y="51" fontSize="5" fill="currentColor" stroke="none" fontFamily="monospace">0,0</text>
    </>
  ),

  // MIRROR_DUEL — due agenti identici ai lati di uno specchio, frecce circolari
  selfplay: ({ H }) => (
    <>
      <path d="M32 8 V56" strokeWidth={1} strokeDasharray="3 2" />
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(${32 - s * 14} 0) scale(${s} 1)`}>
          <rect x="-6" y="18" width="12" height="11" rx="2" fill={H} strokeWidth={1.5} />
          <path d="M-3 23 H-1 M2 23 H4" strokeWidth={1.6} />
          <path d="M0 29 V40 M-7 33 L0 31 L7 35 M0 40 L-5 50 M0 40 L5 50" strokeWidth={1.5} />
        </g>
      ))}
      <path d="M20 10 Q32 2 44 10" strokeWidth={1.2} />
      <path d="M41 6 L44 10 L39 11" strokeWidth={1.2} />
    </>
  ),

  // SWARM_CALL — formazione di quadricotteri
  swarm: ({ H }) => (
    <>
      {[
        [32, 16, 1.1],
        [16, 36, 0.85],
        [48, 36, 0.85],
        [32, 50, 0.7],
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-9 -9 L9 9 M9 -9 L-9 9" strokeWidth={1.6} />
          {[[-9, -9], [9, -9], [-9, 9], [9, 9]].map(([a, b]) => (
            <ellipse key={`${a}${b}`} cx={a} cy={b} rx="5" ry="1.6" strokeWidth={1.1} />
          ))}
          <rect x="-3.5" y="-3.5" width="7" height="7" fill={i === 0 ? 'currentColor' : H} strokeWidth={1.2} />
        </g>
      ))}
    </>
  ),

  // TORCHBEARER — fiamma stilizzata dentro un esagono
  torch: ({ H }) => (
    <>
      <path d="M32 6 L54 19 V45 L32 58 L10 45 V19 Z" strokeWidth={1.3} opacity={0.7} />
      <path d="M32 50 C20 50 18 38 24 30 C26 36 29 37 30 34 C28 26 32 18 38 14 C36 22 44 26 44 36 C44 44 40 50 32 50 Z" fill={H} strokeWidth={1.8} />
      <path d="M32 50 C27 50 26 44 29 40 C30 43 32 43 33 41 C33 37 35 35 37 34 C37 40 39 42 38 46 C37 49 35 50 32 50 Z" fill="currentColor" stroke="none" />
    </>
  ),

  // VMAP_OVERDRIVE — fulmine che attraversa una pila di strati
  jax: ({ H }) => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${10 + i * 4} ${44 - i * 8} L${30 + i * 4} ${50 - i * 8} L${54 - i * 0} ${42 - i * 8} L${34} ${36 - i * 8} Z`} fill={i === 3 ? H : 'none'} strokeWidth={1.2} opacity={0.5 + i * 0.15} />
      ))}
      <path d="M36 4 L24 30 H33 L26 58 L44 24 H35 L42 4 Z" fill="currentColor" strokeWidth={1.2} />
    </>
  ),

  // CLUSTER_HYMN — rack di server con LED
  hpc: ({ H }) => (
    <>
      <rect x="14" y="6" width="36" height="52" strokeWidth={1.6} />
      {[10, 20, 30, 40].map((y, i) => (
        <g key={y}>
          <rect x="18" y={y} width="28" height="7" fill={i === 1 ? H : 'none'} strokeWidth={1.1} />
          <circle cx="22" cy={y + 3.5} r="1.2" fill="currentColor" stroke="none" />
          <circle cx="26" cy={y + 3.5} r="1.2" fill="currentColor" stroke="none" opacity={i % 2 ? 1 : 0.3} />
          <path d={`M32 ${y + 3.5} H43`} strokeWidth={0.8} opacity={0.6} />
        </g>
      ))}
      <path d="M20 54 H44" strokeWidth={0.8} strokeDasharray="1.5 1.5" />
    </>
  ),

  // IRON_REFLEX — braccio robotico con pinza
  ros: ({ H }) => (
    <>
      <path d="M8 56 H34" strokeWidth={1.6} />
      <rect x="14" y="48" width="14" height="8" fill={H} strokeWidth={1.4} />
      <path d="M21 48 L26 30 L44 20" strokeWidth={4} opacity={0.35} />
      <path d="M21 48 L26 30 L44 20" strokeWidth={1.6} />
      <circle cx="26" cy="30" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="44" cy="20" r="2.8" strokeWidth={1.4} />
      <path d="M46 18 L54 12 M46 22 L55 22 M54 12 L57 15 M55 22 L56 26" strokeWidth={1.5} />
    </>
  ),

  // NEON_ARCHITECT — cubo in wireframe sopra una griglia prospettica
  webgl: ({ H }) => (
    <>
      {[-24, -12, 0, 12, 24].map((x) => <path key={x} d={`M32 44 L${32 + x * 1.2} 60`} strokeWidth={0.7} opacity={0.5} />)}
      <path d="M6 52 H58 M2 58 H62" strokeWidth={0.7} opacity={0.5} />
      <path d="M32 8 L50 18 V38 L32 48 L14 38 V18 Z" strokeWidth={1.6} />
      <path d="M14 18 L32 28 L50 18 M32 28 V48" strokeWidth={1.4} />
      <path d="M32 28 L50 18 V38 L32 48 Z" fill={H} stroke="none" />
      <path d="M32 8 L32 28" strokeWidth={0.8} strokeDasharray="2 2" opacity={0.6} />
    </>
  ),

  // INK_DAEMON — pennino sopra un foglio di righe di testo
  writing: ({ H }) => (
    <>
      <rect x="8" y="10" width="30" height="42" strokeWidth={1.4} />
      {[18, 24, 30, 36, 42].map((y, i) => <path key={y} d={`M12 ${y} H${i === 4 ? 24 : 34}`} strokeWidth={0.9} opacity={0.7} />)}
      <path d="M56 8 L60 12 L36 44 L30 46 L32 40 Z" fill={H} strokeWidth={1.6} />
      <path d="M32 40 L36 44 M52 12 L56 16" strokeWidth={1.2} />
      <circle cx="31" cy="45" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
};

export default function SkillArt({ id, size, dim = false }: { id: string; size: number; dim?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const motif = MOTIFS[id];
  const fills = { H: `url(#h${uid})`, D: `url(#d${uid})` };

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="skill-art"
      style={{ opacity: dim ? 0.55 : 1 }}
      aria-hidden
    >
      <defs>
        <pattern id={`h${uid}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 V3" stroke="currentColor" strokeWidth="0.9" />
        </pattern>
        <pattern id={`d${uid}`} width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <circle cx="1.6" cy="1.6" r="0.55" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      {motif ? motif(fills) : <circle cx="32" cy="32" r="14" strokeWidth={1.6} />}
    </svg>
  );
}
