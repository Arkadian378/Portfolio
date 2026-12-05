'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, Lock, Minus, Plus, RotateCcw, ScanLine, Share2, X } from 'lucide-react';
import SkillArt from './SkillArt';
import { bio, projects, publications, skillTrees, skills, type Skill, type SkillTreeId } from '@/data/research';
import { PALETTE, useCyberStore } from '@/store/useCyberStore';
import { CountUp, copyText, useIsMobile } from '@/components/hud/primitives';
import { sfx } from '@/lib/sfx';

/**
 * SKILL MATRIX — albero delle competenze olografico.
 * · explore: mostra i livelli reali con le prove (paper/progetti)
 * · guess:   il visitatore ha lo stesso numero di punti e prova a indovinare la build;
 *            SCAN rivela i livelli reali e calcola la SYNC %.
 * Lo stile (cornici ottagonali, tracce di circuito multiple, tilt 3D) è originale.
 */

const GOLD = '#F5C542';
const COL_W = 122;
const ROW_H = 138;
const PAD_X = 62;
const PAD_Y = 64;
const TREE_W = COL_W * 2 + PAD_X * 2;
const TREE_H = ROW_H * 2 + PAD_Y * 2;
const TOTAL_POINTS = skills.reduce((s, k) => s + k.level, 0);
const MAX_POINTS = skills.reduce((s, k) => s + k.max, 0);
const BY_ID = new Map(skills.map((s) => [s.id, s]));

const center = (s: Skill) => ({ x: PAD_X + s.col * COL_W, y: PAD_Y + s.row * ROW_H });

type Levels = Record<string, number>;
const EMPTY: Levels = Object.fromEntries(skills.map((s) => [s.id, 0]));
const REAL: Levels = Object.fromEntries(skills.map((s) => [s.id, s.level]));

const RANKS = [
  { min: 90, title: 'OPTIMAL_POLICY', text: 'You basically have my weights.' },
  { min: 75, title: 'CONVERGING', text: 'Low loss. A few more epochs and you are me.' },
  { min: 55, title: 'EPSILON_GREEDY', text: 'Good instincts, plenty of exploration left.' },
  { min: 0, title: 'RANDOM_POLICY', text: 'Bold. Wrong, but bold.' },
];

function syncScore(guess: Levels) {
  const err = skills.reduce((s, k) => s + Math.abs((guess[k.id] ?? 0) - k.level), 0);
  // Errore massimo possibile ≈ spostare tutti i punti nel posto sbagliato.
  return Math.max(0, Math.round((1 - err / (TOTAL_POINTS * 2)) * 100));
}

// ─── Tracce di circuito ─────────────────────────────────────────────────────

function Trace({ from, to, color, active }: { from: Skill; to: Skill; color: string; active: boolean }) {
  const a = center(from);
  const b = center(to);
  // Instradamento ortogonale: giù dal genitore, poi di lato, poi nel figlio.
  const midY = from.row === to.row ? a.y : a.y + (b.y - a.y) / 2;
  const d = from.row === to.row ? `M${a.x},${a.y} H${b.x}` : `M${a.x},${a.y} V${midY} H${b.x} V${b.y}`;
  return (
    <g style={{ opacity: active ? 1 : 0.35, transition: 'opacity .4s' }}>
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={PALETTE.bg} strokeWidth={7} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={PALETTE.bg} strokeWidth={1.5} strokeLinejoin="round" />
      {active && (
        <circle r={2.5} fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }}>
          <animateMotion dur="2.4s" repeatCount="indefinite" path={d} />
        </circle>
      )}
    </g>
  );
}

// ─── Nodo ───────────────────────────────────────────────────────────────────

interface NodeView {
  skill: Skill;
  value: number;
  /** Livello reale (mostrato solo dopo lo scan). */
  reveal?: number;
  locked: boolean;
  color: string;
  selected: boolean;
  onSelect: () => void;
  onAdd: () => void;
  onRemove: () => void;
  delay: number;
}

const OCTAGON = 'polygon(22% 0, 78% 0, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0 78%, 0 22%)';
const NOTCHED = 'polygon(10% 0, 90% 0, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0 90%, 0 10%)';

function SkillNode({ skill, value, reveal, locked, color, selected, onSelect, onAdd, onRemove, delay }: NodeView) {
  const size = skill.major ? 90 : 62;
  const [hover, setHover] = useState(false);
  const { x, y } = center(skill);
  const lit = value > 0;
  const c = locked ? '#5a1a2e' : color;
  const delta = reveal === undefined ? null : value - reveal;

  return (
    <div
      className="absolute"
      style={{ left: x, top: y, transform: 'translate(-50%, -50%)', animation: `node-in .5s ${delay}ms both cubic-bezier(.2,.9,.3,1.3)` }}
    >
      <button
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onClick={(e) => {
          onSelect();
          if (e.shiftKey) onRemove();
          else onAdd();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          onSelect();
          onRemove();
        }}
        aria-label={`${skill.name}: ${value}/${skill.max}${locked ? ', locked' : ''}`}
        title={`${skill.codename} — ${skill.name}`}
        className="group relative block transition-transform duration-200 hover:scale-110"
        style={{ width: size, height: size }}
      >
        {/* cornice esterna */}
        <span
          className="absolute inset-0 transition-all duration-300"
          style={{
            clipPath: skill.major ? OCTAGON : NOTCHED,
            background: lit || selected ? c : `${c}66`,
            boxShadow: lit ? `0 0 18px ${c}` : 'none',
            filter: lit ? `drop-shadow(0 0 8px ${c})` : 'none',
          }}
        />
        {/* riempimento */}
        <span
          className="absolute transition-all duration-300"
          style={{
            inset: skill.major ? 4 : 2,
            clipPath: skill.major ? OCTAGON : NOTCHED,
            background: lit ? `radial-gradient(circle at 50% 40%, ${c}40, #0a0f18 70%)` : '#080a12',
          }}
        />
        {skill.major && (
          <span
            className="absolute"
            style={{ inset: 9, clipPath: OCTAGON, border: `1px solid ${c}`, opacity: lit ? 0.7 : 0.25 }}
          />
        )}
        <span className="absolute inset-0 grid place-items-center">
          <span
            className="skill-art-wrap"
            style={{ color: lit ? '#fff7dd' : c, filter: lit ? `drop-shadow(0 0 4px ${c}) drop-shadow(0 0 10px ${c}88)` : 'none' }}
          >
            <SkillArt id={skill.id} size={size * (skill.major ? 0.7 : 0.7)} dim={!lit} />
          </span>
        </span>
        {locked && (
          <span className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center border bg-[#05050A]" style={{ borderColor: c }}>
            <Lock size={10} color={c} />
          </span>
        )}
        {selected && <span className="absolute -inset-2 animate-pulse border border-dashed" style={{ borderColor: c, clipPath: skill.major ? OCTAGON : NOTCHED }} />}
      </button>

      {/* nome in codice al passaggio del mouse */}
      <div
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 border bg-[#05050A]/90 px-2 py-0.5 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap transition-opacity duration-200 md:block"
        style={{ borderColor: c, color: c, textShadow: `0 0 6px ${c}`, opacity: hover ? 1 : 0 }}
      >
        {skill.codename}
      </div>

      {/* contatore livelli */}
      <div
        className="absolute left-1/2 mt-1.5 -translate-x-1/2 border bg-[#05050A] px-1.5 py-px font-mono text-[10px] whitespace-nowrap"
        style={{ borderColor: `${c}99`, color: lit ? c : `${c}cc` }}
      >
        {value}/{skill.max}
        {delta !== null && (
          <span className="ml-1" style={{ color: delta === 0 ? '#4ade80' : PALETTE.magenta }}>
            {delta === 0 ? '✓' : `→${reveal}`}
          </span>
        )}
      </div>

      {/* +/- per il touch (solo nodo selezionato) */}
      {selected && (
        <div className="absolute top-1/2 left-full ml-2 flex -translate-y-1/2 flex-col gap-1 md:hidden">
          <button onClick={onAdd} className="grid h-6 w-6 place-items-center border bg-[#05050A]" style={{ borderColor: c, color: c }} aria-label="Add point">
            <Plus size={12} />
          </button>
          <button onClick={onRemove} className="grid h-6 w-6 place-items-center border bg-[#05050A]" style={{ borderColor: c, color: c }} aria-label="Remove point">
            <Minus size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Albero ─────────────────────────────────────────────────────────────────

function Tree({
  id,
  levels,
  revealed,
  mode,
  selected,
  onSelect,
  change,
}: {
  id: SkillTreeId;
  levels: Levels;
  revealed: boolean;
  mode: 'explore' | 'guess';
  selected: string | null;
  onSelect: (id: string) => void;
  change: (id: string, d: 1 | -1) => void;
}) {
  const tree = skillTrees.find((t) => t.id === id)!;
  const nodes = skills.filter((s) => s.tree === id);
  const spent = nodes.reduce((s, n) => s + levels[n.id], 0);
  const color = mode === 'explore' || revealed ? GOLD : PALETTE.cyan;
  const isLocked = (s: Skill) => (s.parents ?? []).some((p) => levels[p] === 0);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2 flex w-full items-end justify-between border-b px-1 pb-1 font-mono" style={{ borderColor: `${color}55` }}>
        <span className="text-[11px] tracking-[0.3em]" style={{ color }}>
          {tree.label}
        </span>
        <span className="text-[10px] tracking-widest text-white/40">
          {tree.attribute} <b style={{ color }}>{spent}</b>
        </span>
      </div>
      <div className="relative" style={{ width: TREE_W, height: TREE_H }}>
        {/* Le tracce non intercettano mai i click destinati ai nodi. */}
        <svg className="pointer-events-none absolute inset-0" width={TREE_W} height={TREE_H}>
          {nodes.flatMap((n) =>
            (n.parents ?? []).map((pid) => {
              const parent = BY_ID.get(pid)!;
              return <Trace key={`${pid}-${n.id}`} from={parent} to={n} color={color} active={levels[pid] > 0 && levels[n.id] > 0} />;
            }),
          )}
        </svg>
        {nodes.map((n, i) => (
          <SkillNode
            key={n.id}
            skill={n}
            value={levels[n.id]}
            reveal={revealed ? n.level : undefined}
            locked={isLocked(n)}
            color={color}
            selected={selected === n.id}
            onSelect={() => onSelect(n.id)}
            onAdd={() => change(n.id, 1)}
            onRemove={() => change(n.id, -1)}
            delay={i * 60}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Schermata ──────────────────────────────────────────────────────────────

export default function SkillMatrix() {
  const mode = useCyberStore((s) => s.skillMatrix);
  return mode ? <MatrixScreen key={mode} initialMode={mode} /> : null;
}

function MatrixScreen({ initialMode }: { initialMode: 'explore' | 'guess' }) {
  const close = useCyberStore((s) => s.closeSkillMatrix);
  const openSkillMatrix = useCyberStore((s) => s.openSkillMatrix);
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const selectProject = useCyberStore((s) => s.selectProject);
  const isMobile = useIsMobile();
  const mode = initialMode;

  const [guess, setGuess] = useState<Levels>(EMPTY);
  const [revealed, setRevealed] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [mobileTree, setMobileTree] = useState<SkillTreeId>('rl');
  const [copied, setCopied] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);

  const levels = mode === 'explore' ? REAL : guess;
  const spent = Object.values(guess).reduce((a, b) => a + b, 0);
  const left = TOTAL_POINTS - spent;
  const score = useMemo(() => syncScore(guess), [guess]);
  const rank = RANKS.find((r) => score >= r.min)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  // Tilt 3D che segue il mouse (desktop).
  useEffect(() => {
    if (isMobile) return;
    let raf = 0;
    const cur = { x: 0, y: 0 };
    const tgt = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      tgt.x = (e.clientX / window.innerWidth - 0.5) * 2;
      tgt.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = () => {
      cur.x += (tgt.x - cur.x) * 0.08;
      cur.y += (tgt.y - cur.y) * 0.08;
      // Su schermi grandi l'albero si ingrandisce per riempire lo spazio.
      const scale = Math.min(1.4, Math.max(0.8, Math.min(window.innerWidth / 1300, (window.innerHeight - 250) / 420)));
      if (tiltRef.current)
        tiltRef.current.style.transform = `perspective(1400px) scale(${scale}) rotateX(${6 - cur.y * 3.5}deg) rotateY(${cur.x * 4.5}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [isMobile]);

  const change = (id: string, d: 1 | -1) => {
    if (mode !== 'guess' || revealed) return;
    const s = BY_ID.get(id)!;
    const v = guess[id] + d;
    if (v < 0 || v > s.max) return;
    if (d > 0 && (left <= 0 || (s.parents ?? []).some((p) => guess[p] === 0))) return;
    // Togliendo l'ultimo punto si azzerano anche i figli (non più sbloccati).
    const next = { ...guess, [id]: v };
    if (v === 0) {
      const clear = (pid: string) =>
        skills
          .filter((k) => k.parents?.includes(pid))
          .forEach((k) => {
            next[k.id] = 0;
            clear(k.id);
          });
      clear(id);
    }
    setGuess(next);
    sfx(d > 0 ? 'click' : 'close');
  };

  const scan = () => {
    setScanning(true);
    sfx('zone');
    setTimeout(() => {
      setScanning(false);
      setRevealed(true);
      sfx('open');
    }, 1400);
  };

  const reset = () => {
    setGuess(EMPTY);
    setRevealed(false);
    setSelected(null);
  };

  const share = async () => {
    await copyText(`I synced ${score}% with ${bio.name}'s skill matrix (${rank.title}). Can you beat it? ${location.origin}/#skills`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const sel = selected ? BY_ID.get(selected) : null;
  const accent = mode === 'explore' || revealed ? GOLD : PALETTE.cyan;
  const treesToShow = isMobile ? skillTrees.filter((t) => t.id === mobileTree) : skillTrees;

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#05050A]/90 font-mono backdrop-blur-md animate-[fade-in_0.3s_ease-out]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 md:px-8" style={{ borderColor: `${accent}33` }}>
        <div>
          <div className="text-[10px] tracking-[0.35em] text-white/40">NEURAL_IMPLANTS //</div>
          <h2 className="text-lg font-bold tracking-[0.2em] md:text-2xl" style={{ color: accent, textShadow: `0 0 18px ${accent}88` }}>
            {mode === 'explore' ? 'SKILL_MATRIX' : revealed ? 'SCAN_COMPLETE' : 'GUESS_MY_BUILD'}
          </h2>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          {mode === 'guess' && (
            <div className="border px-3 py-1.5 text-center" style={{ borderColor: `${accent}66` }}>
              <div className="text-[9px] tracking-[0.3em] text-white/40">{revealed ? 'SYNC' : 'POINTS LEFT'}</div>
              <div className="text-xl font-bold" style={{ color: accent }}>
                {revealed ? <CountUp to={score} trigger suffix="%" /> : left}
              </div>
            </div>
          )}
          <button
            onClick={() => openSkillMatrix(mode === 'explore' ? 'guess' : 'explore')}
            className="border border-white/20 px-3 py-2 text-[10px] tracking-[0.2em] text-white/70 hover:border-white hover:text-white"
          >
            {mode === 'explore' ? '▶ PLAY: GUESS MY BUILD' : 'VIEW REAL MATRIX'}
          </button>
          <button onClick={close} className="grid h-9 w-9 place-items-center border border-white/20 text-white/60 hover:text-cyber-magenta" aria-label="Close skill matrix">
            <X size={16} />
          </button>
        </div>
      </header>

      {/* Istruzioni / risultato */}
      <div className="px-4 pt-3 text-center text-[11px] tracking-[0.15em] text-white/50 md:px-8">
        {mode === 'explore' && 'Gold nodes are real. Select a node to see the evidence behind it.'}
        {mode === 'guess' && !revealed && (
          <>
            You have <b className="text-cyber-cyan">{TOTAL_POINTS}</b> points, same as me. Allocate them where you think my skills are, then scan.{' '}
            <span className="hidden md:inline">Click = +1 · Shift/right-click = −1 · children unlock after their parent.</span>
          </>
        )}
        {mode === 'guess' && revealed && (
          <span className="animate-[fade-in_0.6s_ease-out]">
            <b style={{ color: GOLD }}>{rank.title}</b> — {rank.text} Nodes show <span className="text-green-400">✓</span> or <span className="text-cyber-magenta">→ real level</span>.
          </span>
        )}
      </div>

      {isMobile && (
        <div className="mx-4 mt-3 grid grid-cols-3 border border-white/10">
          {skillTrees.map((t) => (
            <button
              key={t.id}
              onClick={() => setMobileTree(t.id)}
              className="py-2 text-[10px] tracking-[0.2em]"
              style={{ color: mobileTree === t.id ? PALETTE.bg : accent, background: mobileTree === t.id ? accent : 'transparent' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Alberi con tilt 3D */}
      <div className="relative flex min-h-0 flex-1 items-start justify-center overflow-auto py-6 md:items-center">
        <div
          ref={tiltRef}
          className="flex gap-6 lg:gap-14"
          style={{ transform: 'perspective(1400px) rotateX(6deg)' } as CSSProperties}
        >
          {treesToShow.map((t) => (
            <Tree key={t.id} id={t.id} levels={levels} revealed={revealed} mode={mode} selected={selected} onSelect={setSelected} change={change} />
          ))}
        </div>
        {scanning && <div className="matrix-scan pointer-events-none absolute inset-0" />}
      </div>

      {/* Footer: dettaglio nodo + azioni */}
      <footer className="flex flex-col gap-3 border-t px-4 py-3 md:flex-row md:items-center md:px-8" style={{ borderColor: `${accent}33` }}>
        <div className="min-h-[52px] flex-1">
          {sel ? (
            <div className="flex animate-[fade-in_0.25s_ease-out] gap-4">
              <div
                className="hidden shrink-0 place-items-center border sm:grid"
                style={{ width: 64, height: 64, borderColor: `${accent}66`, color: accent, background: `radial-gradient(circle, ${accent}22, transparent 70%)` }}
              >
                <SkillArt id={sel.id} size={48} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 text-base font-bold tracking-[0.2em]" style={{ color: accent, textShadow: `0 0 12px ${accent}88` }}>
                  {sel.codename}
                  <span className="text-[10px] font-normal tracking-[0.15em] text-white/50">
                    {sel.name.toUpperCase()} · {mode === 'explore' || revealed ? `LVL ${sel.level}/${sel.max}` : `MAX ${sel.max}`}
                  </span>
                </div>
                <p className="text-[11px] text-white/45 italic">“{sel.flavor}”</p>
                <p className="text-xs text-white/70">{mode === 'guess' && !revealed ? 'Is this one of my strengths? Allocate and find out.' : sel.description}</p>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] tracking-wider">
                  <span className="text-white/30">LINKED:</span>
                  {sel.evidence.papers?.map((id) => {
                    const p = publications.find((x) => x.id === id);
                    return p ? (
                      <button key={id} onClick={() => selectPaper(p)} className="text-cyber-cyan hover:underline">
                        ▸ {p.venueShort} · {p.title.split(':')[0]}
                      </button>
                    ) : null;
                  })}
                  {sel.evidence.projects?.map((id) => {
                    const p = projects.find((x) => x.id === id);
                    return p ? (
                      <button key={id} onClick={() => selectProject(p)} className="text-[#c9a6ff] hover:underline">
                        ▸ PROJECT · {p.title}
                      </button>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[11px] tracking-[0.15em] text-white/35">
              {skills.length} NODES · {MAX_POINTS} MAX LEVELS · {TOTAL_POINTS} POINTS ALLOCATED IN THE REAL BUILD
            </p>
          )}
        </div>

        {mode === 'guess' && (
          <div className="flex gap-2">
            <button onClick={reset} className="flex items-center gap-1.5 border border-white/20 px-3 py-2 text-[10px] tracking-[0.2em] text-white/60 hover:text-white">
              <RotateCcw size={12} /> RESET
            </button>
            {!revealed ? (
              <button
                onClick={scan}
                disabled={spent === 0 || scanning}
                className="flex items-center gap-2 border px-5 py-2 text-[11px] font-bold tracking-[0.25em] transition disabled:opacity-30"
                style={{ borderColor: PALETTE.magenta, color: PALETTE.magenta, boxShadow: left === 0 ? `0 0 20px ${PALETTE.magenta}66` : 'none' }}
              >
                <ScanLine size={14} /> {scanning ? 'SCANNING…' : 'SCAN'}
              </button>
            ) : (
              <button onClick={share} className="flex items-center gap-2 border px-5 py-2 text-[11px] font-bold tracking-[0.25em]" style={{ borderColor: GOLD, color: GOLD }}>
                {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? 'COPIED' : 'SHARE SCORE'}
              </button>
            )}
          </div>
        )}
      </footer>
    </div>
  );
}
