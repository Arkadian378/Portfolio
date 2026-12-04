'use client';

import { useEffect, useState, type ReactNode } from 'react';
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
  Swords,
  Users,
} from 'lucide-react';
import { bio, contacts, projects, publicationsByYear } from '@/data/research';
import { PALETTE, ZONES, ZONE_CONFIG, isZone, resetOrbit, useCyberStore, type Zone } from '@/store/useCyberStore';
import { HoloPanel, SectionTitle, ZONE_ICONS } from './primitives';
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
    return { cx: 80 + x * 5.2, cy: 92 + zz * 4.4 };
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
          : 'DRAG TO ORBIT · WHEEL TO ZOOM · ← → OR 1–5 TO NAVIGATE · CLICK THE ISLANDS'}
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
      if (s.isClassicMode || s.selectedPaper || s.selectedProject || e.target instanceof HTMLInputElement) return;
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

// ─── Overlay principale ─────────────────────────────────────────────────────

export default function HudOverlay() {
  const selectedPaper = useCyberStore((s) => s.selectedPaper);
  const selectedProject = useCyberStore((s) => s.selectedProject);
  useNavigationBindings();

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

      <CyberCursor />
      {selectedPaper && <PaperModal key={selectedPaper.id} paper={selectedPaper} />}
      {selectedProject && <ProjectModal key={selectedProject.id} project={selectedProject} />}
    </div>
  );
}
