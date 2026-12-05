'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code,
  Download,
  GraduationCap,
  Mail,
  Power,
  RotateCcw,
  Search,
  Swords,
  Type,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { bio, collaborators, contacts, projects, publicationsByYear, skillTrees, skills } from '@/data/research';
import SkillMatrix from '@/components/skills/SkillMatrix';
import { PALETTE, ZONES, ZONE_CONFIG, isZone, resetOrbit, useCyberStore, type Zone } from '@/store/useCyberStore';
import { HoloPanel, SectionTitle, ZONE_ICONS, useIsMobile } from './primitives';
import { PaperModal, ProjectModal } from './Modals';
import CyberCursor from './CyberCursor';

// ─── Header ─────────────────────────────────────────────────────────────────

function Clock() {
  const [now, setNow] = useState('');
  useEffect(() => {
    const tick = () => setNow(new Date().toISOString().slice(11, 19));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span>{now} UTC</span>;
}

function Breadcrumb() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const paper = useCyberStore((s) => s.selectedPaper);
  const project = useCyberStore((s) => s.selectedProject);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  const exitToLanding = useCyberStore((s) => s.exitToLanding);
  const leaf = paper?.venueShort ?? project?.title;

  return (
    <nav aria-label="Breadcrumb" className="pointer-events-auto flex items-center gap-1.5 text-[10px] tracking-[0.25em] text-white/40">
      <button onClick={exitToLanding} className="hover:text-cyber-cyan">
        ROOT
      </button>
      <span>/</span>
      <button onClick={() => setActiveZone('hub')} className="hover:text-cyber-cyan">
        GRID
      </button>
      <span>/</span>
      <span style={{ color: ZONE_CONFIG[activeZone].color }}>{ZONE_CONFIG[activeZone].label}</span>
      {leaf && (
        <>
          <span>/</span>
          <span className="text-white/80">{leaf.toUpperCase()}</span>
        </>
      )}
    </nav>
  );
}

function Minimap() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const hoveredZone = useCyberStore((s) => s.hoveredZone);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);

  // Proiezione x/z del mondo → SVG 160×110.
  const toMap = (z: Zone) => {
    const [x, , zz] = ZONE_CONFIG[z].position;
    return { cx: 96 + x * 3.6, cy: 98 + zz * 2.95 };
  };
  const hub = toMap('hub');

  return (
    <HoloPanel className="pointer-events-auto hidden p-2 md:block">
      <div className="mb-1 flex justify-between px-1 text-[9px] tracking-[0.3em] text-cyber-cyan/60">
        <span>GRID_MAP</span>
        <span className="animate-pulse">●</span>
      </div>
      <svg width={160} height={110} viewBox="0 0 160 110" className="block">
        <defs>
          <pattern id="mm-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke={PALETTE.violet} strokeOpacity="0.25" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="160" height="110" fill="url(#mm-grid)" />
        {ZONES.filter((z) => z !== 'hub').map((z) => {
          const p = toMap(z);
          return <line key={z} x1={hub.cx} y1={hub.cy} x2={p.cx} y2={p.cy} stroke={PALETTE.cyan} strokeOpacity="0.3" strokeDasharray="2 2" />;
        })}
        {ZONES.map((z) => {
          const p = toMap(z);
          const cfg = ZONE_CONFIG[z];
          const on = z === activeZone;
          return (
            <g key={z} onClick={() => setActiveZone(z)} className="cursor-pointer">
              <title>{cfg.label}</title>
              {on && (
                <circle cx={p.cx} cy={p.cy} r="9" fill="none" stroke={cfg.color} strokeWidth="1">
                  <animate attributeName="r" values="6;11;6" dur="1.6s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite" />
                </circle>
              )}
              <polygon
                points={`${p.cx},${p.cy - 5} ${p.cx + 4.5},${p.cy - 2.5} ${p.cx + 4.5},${p.cy + 2.5} ${p.cx},${p.cy + 5} ${p.cx - 4.5},${p.cy + 2.5} ${p.cx - 4.5},${p.cy - 2.5}`}
                fill={on || hoveredZone === z ? cfg.color : PALETTE.bg}
                stroke={cfg.color}
              />
              <text x={p.cx} y={p.cy + 13} textAnchor="middle" fontSize="6" fill={cfg.color} letterSpacing="1" fontFamily="monospace">
                {cfg.code}
              </text>
            </g>
          );
        })}
      </svg>
    </HoloPanel>
  );
}

function PaletteButton({ compact = false }: { compact?: boolean }) {
  const setPaletteOpen = useCyberStore((s) => s.setPaletteOpen);
  return (
    <button
      onClick={() => setPaletteOpen(true)}
      className="pointer-events-auto flex items-center gap-2 border border-white/20 px-3 py-2 text-[10px] tracking-[0.2em] text-white/60 transition hover:border-cyber-cyan hover:text-cyber-cyan"
      aria-label="Open command palette"
    >
      <Search size={12} />
      {!compact && <kbd className="hidden lg:inline">CTRL K</kbd>}
    </button>
  );
}

function SoundButton() {
  const soundEnabled = useCyberStore((s) => s.soundEnabled);
  const toggleSound = useCyberStore((s) => s.toggleSound);
  return (
    <button
      onClick={toggleSound}
      className="pointer-events-auto flex items-center border border-white/20 px-3 py-2 text-white/60 transition hover:border-cyber-cyan hover:text-cyber-cyan"
      aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
      aria-pressed={soundEnabled}
    >
      {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
    </button>
  );
}

function Header() {
  const toggleClassicMode = useCyberStore((s) => s.toggleClassicMode);
  const exitToLanding = useCyberStore((s) => s.exitToLanding);

  return (
    <header className="flex items-start justify-between gap-4 p-4 md:p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-cyber-cyan/70">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyber-cyan shadow-[0_0_8px_#00F0FF]" />
          NEURAL_GRID // ONLINE · <Clock />
        </div>
        <h1 className="text-xl font-bold tracking-[0.15em] text-white md:text-2xl" style={{ textShadow: `0 0 18px ${PALETTE.cyan}88` }}>
          {bio.name.toUpperCase()}
        </h1>
        <Breadcrumb />
      </div>

      <div className="flex flex-col items-end gap-3">
        <div className="flex gap-2">
          <PaletteButton />
          <SoundButton />
          <button
            onClick={exitToLanding}
            className="pointer-events-auto flex items-center gap-1.5 border border-white/20 px-3 py-2 text-[10px] tracking-[0.2em] text-white/60 transition hover:border-cyber-magenta hover:text-cyber-magenta"
            title="Back to intro"
          >
            <Power size={12} /> <span className="hidden sm:inline">EXIT</span>
          </button>
          <button
            onClick={toggleClassicMode}
            className="pointer-events-auto border border-cyber-cyan bg-cyber-cyan/10 px-4 py-2 text-xs font-bold tracking-[0.2em] text-cyber-cyan transition-all hover:bg-cyber-cyan hover:text-cyber-bg hover:shadow-[0_0_24px_#00F0FF]"
          >
            [ CLASSIC_TEXT_MODE ]
          </button>
        </div>
        <Minimap />
      </div>
    </header>
  );
}

// ─── Barra di navigazione ───────────────────────────────────────────────────

function NavBar() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const hoveredZone = useCyberStore((s) => s.hoveredZone);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  const nextZone = useCyberStore((s) => s.nextZone);

  const arrow = 'pointer-events-auto flex items-center px-2 text-cyber-cyan/60 transition hover:text-cyber-cyan';

  return (
    <nav className="flex flex-col items-center gap-2 p-4 md:p-6" aria-label="Zones">
      <p className="h-4 text-center text-[10px] tracking-[0.3em] text-white/50">
        {hoveredZone
          ? `> OPEN ${ZONE_CONFIG[hoveredZone].label} — ${ZONE_CONFIG[hoveredZone].description.toUpperCase()}`
          : 'DRAG TO ORBIT · WHEEL TO ZOOM · ← → OR 1–7 TO NAVIGATE · CTRL+K TO SEARCH'}
      </p>
      <div className="flex items-stretch gap-1">
        <button onClick={() => nextZone(-1)} className={arrow} aria-label="Previous zone">
          <ChevronLeft size={18} />
        </button>
        <HoloPanel className="pointer-events-auto flex p-1">
          {ZONES.map((z) => {
            const cfg = ZONE_CONFIG[z];
            const Icon = ZONE_ICONS[z];
            const active = activeZone === z;
            return (
              <button
                key={z}
                onClick={() => setActiveZone(z)}
                aria-current={active ? 'page' : undefined}
                className="relative flex items-center gap-2 px-3 py-2 text-[11px] tracking-[0.2em] transition-colors md:px-4"
                style={{
                  color: active ? PALETTE.bg : cfg.color,
                  background: active ? cfg.color : 'transparent',
                  boxShadow: active ? `0 0 20px ${cfg.color}88` : 'none',
                }}
              >
                <Icon size={14} />
                <span className="hidden lg:inline">
                  <span className="opacity-60">{cfg.code}</span> {cfg.label}
                </span>
              </button>
            );
          })}
        </HoloPanel>
        <button onClick={() => nextZone(1)} className={arrow} aria-label="Next zone">
          <ChevronRight size={18} />
        </button>
        <button onClick={resetOrbit} className={arrow} aria-label="Reset view" title="Reset view (double-click)">
          <RotateCcw size={15} />
        </button>
      </div>
    </nav>
  );
}

// ─── Pannelli contestuali per zona ──────────────────────────────────────────

function HubPanel() {
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  return (
    <HoloPanel className="p-5">
      <SectionTitle code="00">SYSTEM_BRIEF</SectionTitle>
      <p className="mb-4 text-sm leading-relaxed text-white/85">{bio.tagline}</p>
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'PAPERS', value: publicationsByYear().length },
          { label: 'PROJECTS', value: projects.length },
          { label: 'AGENTS', value: '∞' },
        ].map((s) => (
          <div key={s.label} className="border border-cyber-cyan/20 bg-cyber-cyan/5 py-2">
            <div className="text-lg font-bold text-cyber-cyan" style={{ textShadow: `0 0 10px ${PALETTE.cyan}` }}>
              {s.value}
            </div>
            <div className="text-[9px] tracking-[0.25em] text-white/50">{s.label}</div>
          </div>
        ))}
      </div>
      <SectionTitle code="00.1">DIRECTORY</SectionTitle>
      <ul className="space-y-1">
        {ZONES.filter((z) => z !== 'hub').map((z) => {
          const cfg = ZONE_CONFIG[z];
          const Icon = ZONE_ICONS[z];
          return (
            <li key={z}>
              <button
                onClick={() => setActiveZone(z)}
                className="group flex w-full items-center gap-3 px-2 py-1.5 text-left text-xs transition hover:bg-white/5"
              >
                <Icon size={14} style={{ color: cfg.color }} />
                <span className="text-white/90 group-hover:text-white">{cfg.label}</span>
                <span className="ml-auto text-[10px] text-white/40">{cfg.description}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </HoloPanel>
  );
}

function PublicationsPanel() {
  const selectPaper = useCyberStore((s) => s.selectPaper);
  return (
    <HoloPanel className="max-h-[58vh] overflow-y-auto p-5">
      <SectionTitle code="01">RESEARCH_ARCHIVE</SectionTitle>
      <ul className="space-y-2">
        {publicationsByYear().map((p) => (
          <li key={p.id}>
            <button
              onClick={() => selectPaper(p)}
              className="group w-full border-l-2 border-cyber-cyan/30 bg-white/[0.02] px-3 py-2 text-left transition hover:border-cyber-cyan hover:bg-cyber-cyan/10"
            >
              <div className="flex items-center gap-2 text-[10px] tracking-widest">
                <span className={p.featured ? 'text-cyber-magenta' : 'text-cyber-cyan'}>{p.venueShort}</span>
                {p.award && <span className="text-yellow-300">★ {p.award.toUpperCase()}</span>}
              </div>
              <div className="mt-1 text-[13px] leading-snug text-white/90 group-hover:text-white">{p.title}</div>
            </button>
          </li>
        ))}
      </ul>
    </HoloPanel>
  );
}

function ProjectsPanel() {
  const selectProject = useCyberStore((s) => s.selectProject);
  return (
    <HoloPanel className="p-5" color={PALETTE.violetLight}>
      <SectionTitle code="02" color={PALETTE.violetLight}>
        PROJECT_VAULT
      </SectionTitle>
      <ul className="space-y-3">
        {projects.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => selectProject(p)}
              className="group w-full border-l-2 border-[#a970ff]/40 px-3 py-1 text-left transition hover:border-[#a970ff] hover:bg-[#a970ff]/10"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{p.title}</span>
                <span className={`text-[9px] tracking-widest ${p.status === 'active' ? 'text-cyber-cyan' : 'text-white/40'}`}>
                  {p.status === 'active' ? '● ACTIVE' : '○ ' + p.status.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-white/60">{p.summary}</p>
              <p className="mt-1 text-[10px] tracking-wider text-[#a970ff]">{p.stack.join(' · ')}</p>
            </button>
          </li>
        ))}
      </ul>
    </HoloPanel>
  );
}

/** Telemetria dimostrativa: curva del ritorno episodico che si aggiorna in tempo reale. */
function useTelemetry(mode: 'cooperative' | 'competitive') {
  const [state, setState] = useState({ episode: 1337, returns: Array.from({ length: 40 }, (_, i) => 0.2 + i * 0.012) });
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        const last = s.returns[s.returns.length - 1];
        const target = mode === 'cooperative' ? 0.85 : 0.5;
        const noise = ((Math.sin(s.episode * 12.9898) * 43758.5453) % 1) * (mode === 'cooperative' ? 0.04 : 0.15);
        const next = Math.min(1, Math.max(0, last + (target - last) * 0.08 + noise));
        return { episode: s.episode + 1, returns: [...s.returns.slice(1), next] };
      });
    }, 350);
    return () => clearInterval(id);
  }, [mode]);
  return state;
}

function MarlPanel() {
  const marlMode = useCyberStore((s) => s.marlMode);
  const setMarlMode = useCyberStore((s) => s.setMarlMode);
  const { episode, returns } = useTelemetry(marlMode);
  const modes = [
    { id: 'cooperative', label: 'COOPERATIVE', icon: Users, color: PALETTE.cyan, desc: 'Shared reward. Agents hold a formation around a moving common goal.' },
    { id: 'competitive', label: 'COMPETITIVE', icon: Swords, color: PALETTE.magenta, desc: 'Zero-sum. One pursuer hunts the nearest evader; evaders flee along the boundary.' },
  ] as const;
  const color = marlMode === 'cooperative' ? PALETTE.cyan : PALETTE.magenta;
  const path = returns.map((r, i) => `${i === 0 ? 'M' : 'L'}${(i / (returns.length - 1)) * 300},${60 - r * 55}`).join(' ');

  return (
    <HoloPanel className="p-5" color={PALETTE.magenta}>
      <SectionTitle code="03" color={PALETTE.magenta}>
        MARL_ARENA // LIVE
      </SectionTitle>
      <div className="mb-3 grid grid-cols-2 gap-2">
        {modes.map((m) => {
          const active = marlMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMarlMode(m.id)}
              className="flex items-center justify-center gap-2 border py-2 text-[11px] tracking-[0.2em] transition"
              style={{
                borderColor: m.color,
                color: active ? PALETTE.bg : m.color,
                background: active ? m.color : 'transparent',
                boxShadow: active ? `0 0 18px ${m.color}aa` : 'none',
              }}
            >
              <m.icon size={14} /> {m.label}
            </button>
          );
        })}
      </div>
      <p className="mb-4 text-xs leading-relaxed text-white/70">{modes.find((m) => m.id === marlMode)?.desc}</p>

      <SectionTitle code="03.1" color={PALETTE.magenta}>
        TELEMETRY
      </SectionTitle>
      <div className="mb-2 grid grid-cols-3 gap-2 text-center text-[10px] tracking-widest text-white/50">
        <div>
          EPISODE
          <div className="text-sm text-white">{episode}</div>
        </div>
        <div>
          AGENTS
          <div className="text-sm text-white">3</div>
        </div>
        <div>
          RETURN
          <div className="text-sm" style={{ color }}>
            {returns[returns.length - 1].toFixed(3)}
          </div>
        </div>
      </div>
      <svg viewBox="0 0 300 62" className="h-16 w-full border border-white/10 bg-black/40">
        <path d={path} fill="none" stroke={color} strokeWidth="1.5" style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
      </svg>
    </HoloPanel>
  );
}

function CollabPanel() {
  const selectedAuthor = useCyberStore((s) => s.selectedAuthor);
  const selectAuthor = useCyberStore((s) => s.selectAuthor);
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const list = collaborators();
  const max = Math.max(...list.map((c) => c.papers.length));
  const active = list.find((c) => c.name === selectedAuthor);

  return (
    <HoloPanel className="max-h-[58vh] overflow-y-auto p-5">
      <SectionTitle code="04">COLLAB_NETWORK</SectionTitle>
      <p className="mb-4 text-xs text-white/60">
        {list.length} co-authors · tap a node or a name to trace joint work.
      </p>
      <ul className="mb-4 space-y-1.5">
        {list.map((c) => {
          const on = c.name === selectedAuthor;
          return (
            <li key={c.name}>
              <button
                onClick={() => selectAuthor(on ? null : c.name)}
                className={`flex w-full items-center gap-3 px-2 py-1.5 text-left text-xs transition ${on ? 'bg-cyber-magenta/15' : 'hover:bg-white/5'}`}
              >
                <span className={`w-32 truncate ${on ? 'text-cyber-magenta' : 'text-white/85'}`}>{c.name}</span>
                <span className="h-1 flex-1 bg-white/10">
                  <span
                    className="block h-full transition-all"
                    style={{ width: `${(c.papers.length / max) * 100}%`, background: on ? PALETTE.magenta : PALETTE.cyan, boxShadow: `0 0 6px ${on ? PALETTE.magenta : PALETTE.cyan}` }}
                  />
                </span>
                <span className="w-4 text-right text-white/50">{c.papers.length}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {active && (
        <div className="animate-[hud-in_0.3s_ease-out]">
          <SectionTitle code="04.1" color={PALETTE.magenta}>
            JOINT_PAPERS
          </SectionTitle>
          <ul className="space-y-1.5">
            {active.papers.map((p) => (
              <li key={p.id}>
                <button onClick={() => selectPaper(p)} className="w-full border-l-2 border-cyber-magenta/50 px-3 py-1.5 text-left text-xs text-white/80 hover:bg-cyber-magenta/10">
                  <span className="mr-2 text-[10px] text-cyber-magenta">{p.venueShort}</span>
                  {p.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </HoloPanel>
  );
}

function SkillsPanel() {
  const openSkillMatrix = useCyberStore((s) => s.openSkillMatrix);
  const gold = ZONE_CONFIG.skills.color;

  return (
    <HoloPanel className="p-5" color={gold}>
      <SectionTitle code="05" color={gold}>
        SKILL_MATRIX
      </SectionTitle>
      <p className="mb-4 text-xs leading-relaxed text-white/65">
        {skills.length} implants across {skillTrees.length} trees. Think you can read my build? You get the same points I have — allocate
        them, then scan.
      </p>
      <button
        onClick={() => openSkillMatrix('guess')}
        className="mb-2 w-full border py-3 text-[12px] font-bold tracking-[0.3em] transition hover:text-cyber-bg"
        style={{ borderColor: gold, color: gold, boxShadow: `0 0 20px ${gold}33` }}
        onMouseEnter={(e) => (e.currentTarget.style.background = gold)}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        ▶ PLAY: GUESS MY BUILD
      </button>
      <button
        onClick={() => openSkillMatrix('explore')}
        className="mb-5 w-full border border-white/20 py-2 text-[10px] tracking-[0.25em] text-white/60 transition hover:border-white hover:text-white"
      >
        VIEW REAL MATRIX (SPOILERS)
      </button>
      <SectionTitle code="05.1" color={gold}>
        TREES
      </SectionTitle>
      <ul className="space-y-2">
        {skillTrees.map((t) => {
          const nodes = skills.filter((k) => k.tree === t.id);
          const max = nodes.reduce((a, k) => a + k.max, 0);
          return (
            <li key={t.id} className="text-[11px]">
              <div className="mb-1 flex justify-between tracking-[0.2em] text-white/70">
                <span>{t.label}</span>
                <span className="text-white/40">??/{max}</span>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: max }, (_, i) => (
                  <span key={i} className="h-1.5 flex-1 bg-white/10" />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </HoloPanel>
  );
}

function AboutPanel() {
  const btn = 'flex items-center gap-1 border px-3 py-1.5 text-[11px] tracking-widest transition';
  return (
    <HoloPanel className="max-h-[58vh] overflow-y-auto p-5" color={PALETTE.violet}>
      <SectionTitle code="04" color={PALETTE.violetLight}>
        IDENTITY_FILE
      </SectionTitle>
      <p className="mb-4 text-sm leading-relaxed text-white/85">{bio.summary}</p>
      <ul className="mb-4 space-y-2">
        {[...bio.education, ...bio.experience].map((e) => (
          <li key={e.role + e.period} className="flex gap-3 text-xs">
            <GraduationCap size={14} className="mt-0.5 shrink-0 text-[#a970ff]" />
            <div>
              <div className="text-white">{e.role}</div>
              <div className="text-white/50">
                {e.institution} · {e.period}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <a href={bio.cvUrl} className={`${btn} border-[#a970ff] text-[#a970ff] hover:bg-[#a970ff] hover:text-cyber-bg`}>
          <Download size={12} /> CV.PDF
        </a>
        <a href={`mailto:${contacts.email}`} className={`${btn} border-cyber-cyan/60 text-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-bg`}>
          <Mail size={12} /> EMAIL
        </a>
        <a href={contacts.github} target="_blank" rel="noreferrer" className={`${btn} border-cyber-cyan/60 text-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-bg`}>
          <Code size={12} /> GITHUB
        </a>
        <a href={contacts.googleScholar} target="_blank" rel="noreferrer" className={`${btn} border-cyber-cyan/60 text-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-bg`}>
          <BookOpen size={12} /> SCHOLAR
        </a>
      </div>
    </HoloPanel>
  );
}

const PANELS: Record<Zone, () => ReactNode> = {
  hub: HubPanel,
  publications: PublicationsPanel,
  projects: ProjectsPanel,
  marl_arena: MarlPanel,
  collab: CollabPanel,
  skills: SkillsPanel,
  about: AboutPanel,
};

function ZonePanel() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const Panel = PANELS[activeZone];
  return (
    <aside key={activeZone} className="pointer-events-auto w-full max-w-sm animate-[hud-in_0.45s_ease-out]">
      <Panel />
    </aside>
  );
}

// ─── Sincronizzazione URL (#zona) e tastiera ────────────────────────────────

function useNavigationBindings() {
  const activeZone = useCyberStore((s) => s.activeZone);

  // Ogni zona ha un link diretto: /#publications, /#marl_arena, …
  useEffect(() => {
    history.replaceState(null, '', `#${activeZone}`);
  }, [activeZone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useCyberStore.getState();
      if (s.isClassicMode || s.paletteOpen || s.skillMatrix || s.selectedPaper || s.selectedProject || e.target instanceof HTMLInputElement) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < ZONES.length) s.setActiveZone(ZONES[idx]);
      else if (e.key === 'ArrowRight') s.nextZone(1);
      else if (e.key === 'ArrowLeft') s.nextZone(-1);
    };
    const onHash = () => {
      const h = location.hash.slice(1);
      if (isZone(h)) useCyberStore.getState().setActiveZone(h);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
}

// ─── Layout telefono ────────────────────────────────────────────────────────
// La scena occupa la parte alta; i contenuti stanno in un bottom sheet a 3 altezze
// (chiuso / metà / pieno) sopra una tab bar con le zone.

type SheetState = 'min' | 'half' | 'full';
const SHEET_HEIGHT: Record<SheetState, string> = { min: '52px', half: '44dvh', full: '78dvh' };

function MobileHeader() {
  const exitToLanding = useCyberStore((s) => s.exitToLanding);
  const toggleClassicMode = useCyberStore((s) => s.toggleClassicMode);
  const activeZone = useCyberStore((s) => s.activeZone);
  const cfg = ZONE_CONFIG[activeZone];
  const btn = 'pointer-events-auto grid h-9 w-9 place-items-center border border-white/15 bg-cyber-bg/60 text-white/70 backdrop-blur-md';

  return (
    <header className="flex items-start justify-between p-3">
      <div>
        <div className="text-[9px] tracking-[0.3em] text-cyber-cyan/70">NEURAL_GRID</div>
        <div className="text-sm font-bold tracking-[0.12em] text-white">{bio.name.toUpperCase()}</div>
        <div className="text-[10px] tracking-[0.25em]" style={{ color: cfg.color }}>
          {`${cfg.code} // ${cfg.label}`}
        </div>
      </div>
      <div className="flex gap-1.5">
        <PaletteButton compact />
        <SoundButton />
        <button onClick={toggleClassicMode} className={btn} aria-label="Classic text mode">
          <Type size={14} />
        </button>
        <button onClick={exitToLanding} className={btn} aria-label="Back to intro">
          <Power size={14} />
        </button>
      </div>
    </header>
  );
}

function MobileSheet() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const [sheet, setSheet] = useState<SheetState>('half');
  const startY = useRef<number | null>(null);
  const Panel = PANELS[activeZone];

  // Cambiando zona il pannello si riapre a metà.
  const [prevZone, setPrevZone] = useState(activeZone);
  if (prevZone !== activeZone) {
    setPrevZone(activeZone);
    if (sheet === 'min') setSheet('half');
  }

  const cycle = () => setSheet((s) => (s === 'min' ? 'half' : s === 'half' ? 'full' : 'min'));
  const onTouchStart = (e: React.TouchEvent) => (startY.current = e.touches[0].clientY);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startY.current === null) return;
    const dy = e.changedTouches[0].clientY - startY.current;
    startY.current = null;
    if (Math.abs(dy) < 12) return cycle();
    setSheet((s) => (dy < 0 ? (s === 'min' ? 'half' : 'full') : s === 'full' ? 'half' : 'min'));
  };

  return (
    <section
      className="pointer-events-auto fixed inset-x-0 bottom-[62px] z-20 flex flex-col border-t border-cyber-cyan/30 bg-[#05050A]/90 backdrop-blur-xl transition-[height] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
      style={{ height: SHEET_HEIGHT[sheet], boxShadow: '0 -10px 40px #00F0FF14' }}
      aria-label="Zone details"
    >
      <button
        onClick={cycle}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="flex shrink-0 flex-col items-center gap-1 py-2"
        aria-label="Resize panel"
      >
        <span className="h-1 w-10 rounded-full bg-cyber-cyan/50" />
        <span className="text-[9px] tracking-[0.3em] text-white/40">
          {sheet === 'min' ? 'TAP TO EXPAND' : 'DRAG TO ORBIT ABOVE'}
        </span>
      </button>
      <div key={activeZone} className="mobile-sheet min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 animate-[fade-in_0.4s_ease-out]">
        <Panel />
      </div>
    </section>
  );
}

function MobileTabBar() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  return (
    <nav
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 grid h-[62px] grid-cols-7 border-t border-white/10 bg-[#05050A]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      aria-label="Zones"
    >
      {ZONES.map((z) => {
        const cfg = ZONE_CONFIG[z];
        const Icon = ZONE_ICONS[z];
        const on = z === activeZone;
        return (
          <button
            key={z}
            onClick={() => setActiveZone(z)}
            aria-current={on ? 'page' : undefined}
            className="relative flex flex-col items-center justify-center gap-1 text-[8px] tracking-[0.15em]"
            style={{ color: on ? cfg.color : 'rgba(255,255,255,0.45)' }}
          >
            <span
              className="absolute top-0 h-0.5 w-8 transition-all"
              style={{ background: on ? cfg.color : 'transparent', boxShadow: on ? `0 0 10px ${cfg.color}` : 'none' }}
            />
            <Icon size={18} style={{ filter: on ? `drop-shadow(0 0 6px ${cfg.color})` : 'none' }} />
            {cfg.label.split(/[_ /]/)[0]}
          </button>
        );
      })}
    </nav>
  );
}

// ─── Overlay principale ─────────────────────────────────────────────────────

export default function HudOverlay() {
  const selectedPaper = useCyberStore((s) => s.selectedPaper);
  const selectedProject = useCyberStore((s) => s.selectedProject);
  const isMobile = useIsMobile();
  useNavigationBindings();

  const modals = (
    <>
      {selectedPaper && <PaperModal key={selectedPaper.id} paper={selectedPaper} />}
      {selectedProject && <ProjectModal key={selectedProject.id} project={selectedProject} />}
    </>
  );

  if (isMobile) {
    return (
      <div className="animate-[fade-in_0.8s_ease-out] font-mono">
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20">
          <MobileHeader />
        </div>
        <MobileSheet />
        <MobileTabBar />
        <SkillMatrix />
        {modals}
      </div>
    );
  }

  return (
    <div className="animate-[fade-in_0.8s_ease-out]">
      {/* Effetti schermo: scanlines + cornice */}
      <div className="hud-scanlines pointer-events-none fixed inset-0 z-10" />
      <div className="pointer-events-none fixed inset-3 z-10 border border-cyber-cyan/10" />

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col font-mono">
        <Header />
        <div className="flex flex-1 items-center px-4 md:px-6">
          <ZonePanel />
        </div>
        <NavBar />
      </div>

      <SkillMatrix />
      <CyberCursor />
      {modals}
    </div>
  );
}
