'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Code,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  GraduationCap,
  Mail,
  Network,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import { bio, contacts, projects, publicationsByYear, type Publication } from '@/data/research';
import { PALETTE, ZONES, ZONE_CONFIG, useCyberStore, type Zone } from '@/store/useCyberStore';

// ─── Primitive UI ───────────────────────────────────────────────────────────

/** Pannello "vetro olografico" con angoli tagliati e bordi neon. */
function HoloPanel({
  children,
  color = PALETTE.cyan,
  className = '',
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative border bg-[#05050A]/75 backdrop-blur-md ${className}`}
      style={{
        borderColor: `${color}55`,
        boxShadow: `0 0 24px ${color}22, inset 0 0 24px ${color}0d`,
        clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))',
      }}
    >
      <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2" style={{ borderColor: color }} />
      <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2" style={{ borderColor: color }} />
      {children}
    </div>
  );
}

function SectionTitle({ code, children, color = PALETTE.cyan }: { code: string; children: ReactNode; color?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase" style={{ color }}>
      <span className="opacity-50">{code}</span>
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${color}aa, transparent)` }} />
      <span style={{ textShadow: `0 0 8px ${color}` }}>{children}</span>
    </div>
  );
}

const ZONE_ICONS: Record<Zone, typeof Cpu> = {
  hub: Cpu,
  publications: BookOpen,
  marl_arena: Network,
  about: User,
};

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

function Header() {
  const toggleClassicMode = useCyberStore((s) => s.toggleClassicMode);
  return (
    <header className="flex items-start justify-between p-4 md:p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-cyber-cyan/70">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyber-cyan shadow-[0_0_8px_#00F0FF]" />
          NEURAL_GRID // ONLINE · <Clock />
        </div>
        <h1
          className="text-xl font-bold tracking-[0.15em] text-white md:text-2xl"
          style={{ textShadow: `0 0 18px ${PALETTE.cyan}88` }}
        >
          {bio.name.toUpperCase()}
        </h1>
        <p className="text-xs tracking-widest text-cyber-magenta">{bio.role.toUpperCase()}</p>
      </div>

      <button
        onClick={toggleClassicMode}
        className="pointer-events-auto group relative border border-cyber-cyan bg-cyber-cyan/10 px-4 py-2 text-xs font-bold tracking-[0.2em] text-cyber-cyan transition-all hover:bg-cyber-cyan hover:text-cyber-bg hover:shadow-[0_0_24px_#00F0FF]"
      >
        [ CLASSIC_TEXT_MODE ]
      </button>
    </header>
  );
}

// ─── Barra di navigazione ───────────────────────────────────────────────────

function NavBar() {
  const activeZone = useCyberStore((s) => s.activeZone);
  const hoveredZone = useCyberStore((s) => s.hoveredZone);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);

  return (
    <nav className="flex flex-col items-center gap-2 p-4 md:p-6">
      <p className="h-4 text-[10px] tracking-[0.3em] text-white/50">
        {hoveredZone ? `> OPEN ${ZONE_CONFIG[hoveredZone].label}` : 'MOVE MOUSE TO LOOK · KEYS 1–4 TO NAVIGATE'}
      </p>
      <HoloPanel className="pointer-events-auto flex p-1">
        {ZONES.map((z) => {
          const cfg = ZONE_CONFIG[z];
          const Icon = ZONE_ICONS[z];
          const active = activeZone === z;
          return (
            <button
              key={z}
              onClick={() => setActiveZone(z)}
              className="relative flex items-center gap-2 px-3 py-2 text-[11px] tracking-[0.2em] transition-colors md:px-5"
              style={{
                color: active ? PALETTE.bg : cfg.color,
                background: active ? cfg.color : 'transparent',
                boxShadow: active ? `0 0 20px ${cfg.color}88` : 'none',
              }}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">
                <span className="opacity-60">{cfg.code}</span> {cfg.label}
              </span>
            </button>
          );
        })}
      </HoloPanel>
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
      <ul className="mb-4 space-y-1 text-xs text-white/70">
        {bio.interests.map((i) => (
          <li key={i}>
            <span className="text-cyber-magenta">▸</span> {i}
          </li>
        ))}
      </ul>
      <button
        onClick={() => setActiveZone('publications')}
        className="w-full border border-cyber-magenta/60 py-2 text-[11px] tracking-[0.25em] text-cyber-magenta transition hover:bg-cyber-magenta hover:text-cyber-bg"
      >
        &gt; ACCESS RESEARCH ARCHIVE
      </button>
    </HoloPanel>
  );
}

function PublicationsPanel() {
  const selectPaper = useCyberStore((s) => s.selectPaper);
  return (
    <HoloPanel className="max-h-[60vh] overflow-y-auto p-5">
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

function MarlPanel() {
  const marlMode = useCyberStore((s) => s.marlMode);
  const setMarlMode = useCyberStore((s) => s.setMarlMode);
  const modes = [
    { id: 'cooperative', label: 'COOPERATIVE', icon: Users, color: PALETTE.cyan, desc: 'Shared reward. Agents hold a formation around a moving common goal.' },
    { id: 'competitive', label: 'COMPETITIVE', icon: Swords, color: PALETTE.magenta, desc: 'Zero-sum. One pursuer hunts the nearest evader; evaders flee along the boundary.' },
  ] as const;

  return (
    <HoloPanel className="p-5" color={PALETTE.magenta}>
      <SectionTitle code="02" color={PALETTE.magenta}>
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

      <SectionTitle code="02.1" color={PALETTE.magenta}>
        PROJECTS
      </SectionTitle>
      <ul className="space-y-3">
        {projects.map((p) => (
          <li key={p.id} className="border-l-2 border-cyber-magenta/40 pl-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">{p.title}</span>
              {p.links.github && (
                <a
                  href={p.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyber-cyan hover:text-white"
                  aria-label={`${p.title} source code`}
                >
                  <Code size={14} />
                </a>
              )}
            </div>
            <p className="text-xs text-white/60">{p.summary}</p>
            {p.metrics && (
              <div className="mt-1 flex gap-3 text-[10px] tracking-wider text-cyber-cyan">
                {p.metrics.map((m) => (
                  <span key={m.label}>
                    {m.label}: <b>{m.value}</b>
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </HoloPanel>
  );
}

function AboutPanel() {
  return (
    <HoloPanel className="max-h-[60vh] overflow-y-auto p-5" color={PALETTE.violet}>
      <SectionTitle code="03" color="#a970ff">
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
        <a href={bio.cvUrl} className="flex items-center gap-1 border border-[#a970ff] px-3 py-1.5 text-[11px] tracking-widest text-[#a970ff] transition hover:bg-[#a970ff] hover:text-cyber-bg">
          <Download size={12} /> CV.PDF
        </a>
        <a href={`mailto:${contacts.email}`} className="flex items-center gap-1 border border-cyber-cyan/60 px-3 py-1.5 text-[11px] tracking-widest text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg">
          <Mail size={12} /> EMAIL
        </a>
        <a href={contacts.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 border border-cyber-cyan/60 px-3 py-1.5 text-[11px] tracking-widest text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg">
          <Code size={12} /> GITHUB
        </a>
        <a href={contacts.googleScholar} target="_blank" rel="noreferrer" className="flex items-center gap-1 border border-cyber-cyan/60 px-3 py-1.5 text-[11px] tracking-widest text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg">
          <BookOpen size={12} /> SCHOLAR
        </a>
      </div>
    </HoloPanel>
  );
}

const PANELS: Record<Zone, () => ReactNode> = {
  hub: HubPanel,
  publications: PublicationsPanel,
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

// ─── Modale pubblicazione ───────────────────────────────────────────────────

function PaperModal({ paper }: { paper: Publication }) {
  const closePaper = useCyberStore((s) => s.closePaper);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closePaper();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closePaper]);

  const copyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(paper.bibtex);
    } catch {
      // Fallback per contesti non sicuri (http) dove l'API clipboard non è disponibile.
      const ta = document.createElement('textarea');
      ta.value = paper.bibtex;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const links = [
    { href: paper.links.arxiv, label: 'ARXIV', icon: ExternalLink },
    { href: paper.links.github, label: 'CODE', icon: Code },
    { href: paper.links.project, label: 'PROJECT', icon: ExternalLink },
    { href: paper.links.video, label: 'VIDEO', icon: ExternalLink },
  ].filter((l): l is { href: string; label: string; icon: typeof Code } => Boolean(l.href));

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-cyber-bg/60 p-4 backdrop-blur-sm animate-[fade-in_0.25s_ease-out]"
      onClick={closePaper}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paper-title"
    >
      <div className="w-full max-w-2xl animate-[hud-in_0.35s_ease-out]" onClick={(e) => e.stopPropagation()}>
        <HoloPanel className="max-h-[85vh] overflow-y-auto p-6 md:p-8">
          <button onClick={closePaper} className="absolute top-4 right-4 text-white/50 hover:text-cyber-magenta" aria-label="Close">
            <X size={20} />
          </button>

          <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] tracking-[0.25em]">
            <span className="border border-cyber-magenta px-2 py-0.5 text-cyber-magenta">{paper.venueShort}</span>
            {paper.award && (
              <span className="flex items-center gap-1 text-yellow-300">
                <Award size={12} /> {paper.award.toUpperCase()}
              </span>
            )}
            <span className="text-white/40">{paper.venueType.toUpperCase()}</span>
          </div>

          <h2 id="paper-title" className="mb-3 text-xl leading-snug font-bold text-white md:text-2xl" style={{ textShadow: `0 0 16px ${PALETTE.cyan}55` }}>
            {paper.title}
          </h2>

          <p className="mb-5 text-sm text-white/60">
            {paper.authors.map((a, i) => (
              <span key={a}>
                <span className={a === paper.highlightAuthor ? 'font-bold text-cyber-cyan' : ''}>{a}</span>
                {i < paper.authors.length - 1 && ', '}
              </span>
            ))}
          </p>

          <SectionTitle code=">>">ABSTRACT</SectionTitle>
          <p className="mb-5 font-sans text-sm leading-relaxed text-white/85">{paper.abstract}</p>

          <div className="mb-5 flex flex-wrap gap-2">
            {paper.tags.map((t) => (
              <span key={t} className="bg-cyber-violet/25 px-2 py-0.5 text-[10px] tracking-widest text-[#b98bff]">
                #{t.toUpperCase().replace(/\s/g, '_')}
              </span>
            ))}
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 border border-cyber-cyan/60 px-3 py-1.5 text-[11px] tracking-widest text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg"
              >
                <l.icon size={12} /> {l.label}
              </a>
            ))}
          </div>

          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] tracking-[0.3em] text-cyber-cyan/70">BIBTEX</span>
            <button
              onClick={copyBibtex}
              className="flex items-center gap-1.5 border border-cyber-magenta bg-cyber-magenta/10 px-3 py-1.5 text-[11px] font-bold tracking-widest text-cyber-magenta transition hover:bg-cyber-magenta hover:text-cyber-bg hover:shadow-[0_0_18px_#FF0055]"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'COPIED_TO_CLIPBOARD' : 'COPY BIBTEX'}
            </button>
          </div>
          <pre className="overflow-x-auto border border-white/10 bg-black/60 p-3 text-[11px] leading-relaxed text-emerald-300/90">
            {paper.bibtex}
          </pre>
        </HoloPanel>
      </div>
    </div>
  );
}

// ─── Overlay principale ─────────────────────────────────────────────────────

export default function HudOverlay() {
  const selectedPaper = useCyberStore((s) => s.selectedPaper);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);

  // Scorciatoie da tastiera 1–4.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < ZONES.length && !(e.target instanceof HTMLInputElement)) setActiveZone(ZONES[idx]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setActiveZone]);

  return (
    <>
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

      {selectedPaper && (
        <div className="font-mono">
          <PaperModal key={selectedPaper.id} paper={selectedPaper} />
        </div>
      )}
    </>
  );
}
