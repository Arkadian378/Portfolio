'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, Play } from 'lucide-react';
import { agentReplays, bio, featuredPublications, projects, publications } from '@/data/research';
import { PALETTE, ZONES, ZONE_CONFIG, landingScroll, useCyberStore } from '@/store/useCyberStore';
import { CountUp, ScrambleText, ZONE_ICONS } from '@/components/hud/primitives';

/**
 * Landing "a scroll": il documento scorre normalmente sopra al Canvas fisso.
 * Lo scroll aggiorna `landingScroll.progress` (0→1) che guida la camera 3D
 * dallo spazio, attraverso la rete neurale, fino all'hub della griglia.
 */

const SECTIONS = [
  { id: 'boot', label: 'BOOT' },
  { id: 'mission', label: 'MISSION' },
  { id: 'research', label: 'RESEARCH' },
  { id: 'arena', label: 'REPLAYS' },
  { id: 'enter', label: 'ENTER' },
] as const;

// ─── Hook: visibilità di una sezione (per i reveal) ─────────────────────────

function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function Section({
  id,
  children,
  align = 'left',
}: {
  id: string;
  children: (shown: boolean) => ReactNode;
  align?: 'left' | 'right' | 'center';
}) {
  const [ref, shown] = useInView<HTMLElement>();
  const justify = align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
  return (
    <section id={id} ref={ref} data-shown={shown} className={`reveal-group relative flex min-h-dvh items-center px-6 md:px-16 ${justify}`}>
      {children(shown)}
    </section>
  );
}

/** Elemento con reveal animato; `i` = indice per lo stagger. */
function R({ i = 0, children, className = '', as = 'div' }: { i?: number; children: ReactNode; className?: string; as?: 'div' | 'li' | 'p' }) {
  const Tag = as;
  return (
    <Tag className={`reveal ${className}`} style={{ ['--d' as string]: `${i * 90}ms` }}>
      {children}
    </Tag>
  );
}

function Kicker({ code, children, color = PALETTE.cyan }: { code: string; children: ReactNode; color?: string }) {
  return (
    <R className="mb-4 flex items-center gap-3 font-mono text-[11px] tracking-[0.35em]">
      <span style={{ color }}>{code}</span>
      <span className="h-px w-16" style={{ background: color }} />
      <span className="text-white/50">{children}</span>
    </R>
  );
}

// ─── Barra superiore (menu della landing) ───────────────────────────────────

function TopBar({ active }: { active: string }) {
  const enterGrid = useCyberStore((s) => s.enterGrid);
  const setClassicMode = useCyberStore((s) => s.setClassicMode);

  return (
    <header className="fixed inset-x-0 top-0 z-30 font-mono">
      <div className="mx-auto flex items-center justify-between gap-6 border-b border-white/5 bg-cyber-bg/40 px-6 py-4 backdrop-blur-md md:px-10">
        <a href="#boot" className="flex items-center gap-3 text-sm font-bold tracking-[0.2em] text-white">
          <span className="grid h-8 w-8 place-items-center border border-cyber-cyan text-[10px] text-cyber-cyan shadow-[0_0_12px_#00F0FF66]">NG</span>
          <span className="hidden sm:inline">{bio.name.toUpperCase()}</span>
        </a>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Intro sections">
          {SECTIONS.slice(1).map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`relative px-3 py-2 text-[11px] tracking-[0.25em] transition ${active === s.id ? 'text-cyber-cyan' : 'text-white/50 hover:text-white'}`}
            >
              {s.label}
              <span
                className="absolute inset-x-3 -bottom-px h-px origin-left bg-cyber-cyan transition-transform duration-500"
                style={{ transform: `scaleX(${active === s.id ? 1 : 0})` }}
              />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={() => useCyberStore.getState().setPaletteOpen(true)}
            className="hidden border border-white/15 px-3 py-2 text-[10px] tracking-[0.2em] text-white/50 hover:text-white sm:block"
          >
            CTRL K
          </button>
          <button onClick={() => setClassicMode(true)} className="hidden px-3 py-2 text-[10px] tracking-[0.2em] text-white/50 hover:text-white sm:block">
            TEXT_MODE
          </button>
          <button
            onClick={() => enterGrid()}
            className="group flex items-center gap-2 border border-cyber-magenta px-4 py-2 text-[11px] font-bold tracking-[0.2em] text-cyber-magenta transition hover:bg-cyber-magenta hover:text-cyber-bg hover:shadow-[0_0_24px_#FF0055]"
          >
            SKIP_INTRO <ArrowRight size={14} className="transition group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Rail laterale di avanzamento ───────────────────────────────────────────

function ProgressRail({ active, progress }: { active: string; progress: number }) {
  return (
    <div className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-5 font-mono md:flex">
      <span className="text-[10px] tracking-[0.3em] text-cyber-cyan">{String(Math.round(progress * 100)).padStart(3, '0')}%</span>
      <div className="relative flex flex-col gap-5">
        <span className="absolute top-0 right-[3px] h-full w-px bg-white/10" />
        <span className="absolute top-0 right-[3px] w-px bg-cyber-cyan shadow-[0_0_8px_#00F0FF]" style={{ height: `${progress * 100}%` }} />
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="group relative flex items-center justify-end gap-3" aria-label={s.label}>
            <span className={`text-[9px] tracking-[0.3em] transition ${active === s.id ? 'text-white' : 'text-transparent group-hover:text-white/50'}`}>
              {s.label}
            </span>
            <span
              className={`relative h-[7px] w-[7px] rotate-45 border transition ${
                active === s.id ? 'border-cyber-cyan bg-cyber-cyan shadow-[0_0_10px_#00F0FF]' : 'border-white/30 bg-cyber-bg'
              }`}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

// ─── Sezioni ────────────────────────────────────────────────────────────────

const BOOT_LINES = [
  '> initialising neural_grid v2.6 ...',
  '> loading policy weights [██████████] 100%',
  '> spawning agents: 3/3 online',
  '> handshake with observer ... OK',
];

function Hero() {
  return (
    <Section id="boot">
      {(shown) => (
        <div className="max-w-4xl">
          <div className="mb-8 space-y-1 font-mono text-[11px] text-cyber-cyan/70">
            {BOOT_LINES.map((l, i) => (
              <p key={l} className="boot-line" style={{ animationDelay: `${300 + i * 350}ms` }}>
                {l}
              </p>
            ))}
          </div>
          <h1 className="glitch font-mono text-5xl leading-[0.95] font-bold tracking-tight text-white sm:text-7xl lg:text-8xl" data-text={bio.name.toUpperCase()}>
            <ScrambleText text={bio.name.toUpperCase()} trigger={shown} />
          </h1>
          <R i={2} className="mt-6 font-mono text-sm tracking-[0.3em] text-cyber-magenta md:text-base">
            {bio.role.toUpperCase()}
          </R>
          <R i={3} className="mt-6 max-w-xl text-lg leading-relaxed text-white/70 md:text-xl">
            {bio.tagline}
          </R>
          <R i={5} className="mt-16 flex items-center gap-4 font-mono text-[11px] tracking-[0.35em] text-white/50">
            <span className="scroll-mouse" />
            SCROLL TO JACK IN
            <ChevronDown size={14} className="animate-bounce text-cyber-cyan" />
          </R>
        </div>
      )}
    </Section>
  );
}

function Mission() {
  const years = new Date().getFullYear() - Math.min(...publications.map((p) => p.year)) + 1;
  return (
    <Section id="mission">
      {(shown) => (
        <div className="max-w-2xl">
          <Kicker code="01">MISSION_STATEMENT</Kicker>
          <h2 className="mb-6 font-mono text-3xl leading-tight font-bold text-white md:text-5xl">
            <ScrambleText text="TEACHING MACHINES" trigger={shown} />
            <br />
            <span className="text-cyber-cyan" style={{ textShadow: `0 0 24px ${PALETTE.cyan}88` }}>
              <ScrambleText text="TO WORK TOGETHER." trigger={shown} />
            </span>
          </h2>
          <R i={2} as="p" className="mb-8 text-lg leading-relaxed text-white/75">
            {bio.summary}
          </R>
          <R i={3} className="mb-10 grid grid-cols-3 gap-4 font-mono">
            {[
              { v: publications.length, l: 'PAPERS' },
              { v: projects.length, l: 'OPEN-SOURCE' },
              { v: years, l: 'YEARS', s: '+' },
            ].map((s) => (
              <div key={s.l} className="border-l-2 border-cyber-cyan/50 pl-4">
                <div className="text-4xl font-bold text-white md:text-5xl">
                  <CountUp to={s.v} trigger={shown} suffix={s.s} />
                </div>
                <div className="text-[10px] tracking-[0.3em] text-white/50">{s.l}</div>
              </div>
            ))}
          </R>
          <ul className="flex flex-wrap gap-2 font-mono">
            {bio.interests.map((t, i) => (
              <R as="li" i={4 + i} key={t} className="border border-cyber-violet/60 bg-cyber-violet/10 px-3 py-1.5 text-[11px] tracking-wider text-[#c9a6ff]">
                {t}
              </R>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

function Research() {
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  return (
    <Section id="research" align="right">
      {(shown) => (
        <div className="w-full max-w-2xl">
          <Kicker code="02" color={PALETTE.magenta}>
            SELECTED_RESEARCH
          </Kicker>
          <h2 className="mb-8 font-mono text-3xl font-bold text-white md:text-5xl">
            <ScrambleText text="FEATURED PAPERS" trigger={shown} />
          </h2>
          <div className="space-y-4">
            {featuredPublications().map((p, i) => (
              <R i={2 + i * 2} key={p.id}>
                <button
                  onClick={() => selectPaper(p)}
                  className="paper-card group relative block w-full overflow-hidden border border-white/10 bg-cyber-bg/70 p-6 text-left backdrop-blur-md transition duration-500 hover:-translate-y-1 hover:border-cyber-magenta"
                >
                  <span className="absolute inset-y-0 left-0 w-1 bg-cyber-magenta transition-all duration-500 group-hover:w-2 group-hover:shadow-[0_0_20px_#FF0055]" />
                  <div className="mb-2 flex items-center gap-3 font-mono text-[11px] tracking-[0.25em]">
                    <span className="text-cyber-magenta">{p.venueShort}</span>
                    {p.award && <span className="text-yellow-300">★ {p.award.toUpperCase()}</span>}
                  </div>
                  <h3 className="mb-2 text-lg leading-snug font-semibold text-white md:text-xl">{p.title}</h3>
                  <p className="line-clamp-2 text-sm text-white/60">{p.abstract}</p>
                  <span className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.25em] text-cyber-cyan opacity-60 transition group-hover:opacity-100">
                    OPEN_IN_TERMINAL <ArrowRight size={12} />
                  </span>
                </button>
              </R>
            ))}
          </div>
          <R i={7} className="mt-6">
            <button onClick={() => setActiveZone('publications')} className="font-mono text-[11px] tracking-[0.3em] text-white/50 transition hover:text-cyber-cyan">
              VIEW ALL {publications.length} PUBLICATIONS →
            </button>
          </R>
        </div>
      )}
    </Section>
  );
}

function Arena() {
  const playReplay = useCyberStore((s) => s.playReplay);
  const clips = agentReplays.slice(0, 3);

  return (
    <Section id="arena">
      {(shown) => (
        <div className="max-w-4xl">
          <Kicker code="03" color={PALETTE.violetLight}>
            AGENT_REPLAYS
          </Kicker>
          <h2 className="mb-8 font-mono text-3xl font-bold text-white md:text-5xl">
            <ScrambleText text="ONE ENVIRONMENT." trigger={shown} />
            <br />
            <span className="text-white/40">
              <ScrambleText text="MANY MINDS." trigger={shown} />
            </span>
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {clips.map((c, i) => (
              <R i={2 + i} key={c.id}>
                <button
                  onClick={() => playReplay(c.id, true)}
                  className="group relative block h-full w-full border bg-cyber-bg/70 text-left backdrop-blur-md transition duration-500 hover:-translate-y-1"
                  style={{ borderColor: `${PALETTE.magenta}55` }}
                >
                  <div className="relative aspect-video overflow-hidden">
                    {c.poster && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.poster} alt="" className="h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
                    )}
                    <span className="hud-scanlines absolute inset-0 opacity-50" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-11 w-11 items-center justify-center border border-cyber-magenta bg-black/50 text-cyber-magenta transition group-hover:bg-cyber-magenta group-hover:text-cyber-bg">
                        <Play size={18} />
                      </span>
                    </span>
                    <span className="absolute left-2 top-2 font-mono text-[9px] tracking-[0.2em] text-white/70">CAM_{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-mono text-sm font-bold tracking-[0.15em] text-white">{c.title.toUpperCase()}</h3>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.15em] text-cyber-magenta">{c.env}</p>
                  </div>
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{ boxShadow: `inset 0 0 40px ${PALETTE.magenta}33, 0 0 30px ${PALETTE.magenta}33` }}
                  />
                </button>
              </R>
            ))}
          </div>
          <R i={6} className="mt-6">
            <button onClick={() => playReplay(agentReplays[0]?.id ?? '', true)} className="font-mono text-[11px] tracking-[0.3em] text-white/50 transition hover:text-cyber-magenta">
              OPEN ALL {agentReplays.length} REPLAYS →
            </button>
          </R>
        </div>
      )}
    </Section>
  );
}

function Enter() {
  const enterGrid = useCyberStore((s) => s.enterGrid);
  return (
    <Section id="enter" align="center">
      {(shown) => (
        <div className="flex w-full max-w-4xl flex-col items-center text-center">
          <Kicker code="04">ACCESS_GRANTED</Kicker>
          <R i={1}>
            <button onClick={() => enterGrid()} className="enter-btn group relative my-6 font-mono text-4xl font-bold tracking-[0.2em] text-white sm:text-6xl">
              <span className="relative z-10">
                <ScrambleText text="ENTER THE GRID" trigger={shown} />
              </span>
              <span className="enter-ring" />
            </button>
          </R>
          <R i={2} as="p" className="mb-12 font-mono text-[11px] tracking-[0.3em] text-white/50">
            OR JUMP STRAIGHT TO A NODE
          </R>
          <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-5">
            {ZONES.map((z, i) => {
              const cfg = ZONE_CONFIG[z];
              const Icon = ZONE_ICONS[z];
              return (
                <R i={3 + i} key={z}>
                  <button
                    onClick={() => enterGrid(z)}
                    className="group flex h-full w-full flex-col items-start gap-3 border border-white/10 bg-cyber-bg/70 p-4 text-left font-mono backdrop-blur-md transition duration-300 hover:-translate-y-1"
                    style={{ ['--c' as string]: cfg.color }}
                  >
                    <Icon size={18} style={{ color: cfg.color }} />
                    <span className="text-[10px] tracking-[0.25em] text-white/40">{cfg.code}</span>
                    <span className="text-xs tracking-[0.15em] text-white group-hover:text-[var(--c)]">{cfg.label}</span>
                  </button>
                </R>
              );
            })}
          </div>
        </div>
      )}
    </Section>
  );
}

// ─── Landing ────────────────────────────────────────────────────────────────

export default function Landing() {
  const [active, setActive] = useState<string>('boot');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Ogni volta che si torna alla landing si riparte dall'alto (la camera rivola nello spazio).
    window.scrollTo({ top: 0, behavior: 'instant' });
    landingScroll.progress = 0;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        landingScroll.progress = p;
        setProgress(p);
        const mid = window.innerHeight / 2;
        for (const s of SECTIONS) {
          const r = document.getElementById(s.id)?.getBoundingClientRect();
          if (r && r.top <= mid && r.bottom >= mid) setActive(s.id);
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="relative z-10">
      <TopBar active={active} />
      <ProgressRail active={active} progress={progress} />
      {/* Velo scuro a sinistra per leggibilità del testo sopra la scena 3D */}
      <div className="pointer-events-none fixed inset-y-0 left-0 w-full bg-gradient-to-r from-cyber-bg/80 via-cyber-bg/30 to-transparent md:w-2/3" />
      <div className="hud-scanlines pointer-events-none fixed inset-0" />
      <main className="relative">
        <Hero />
        <Mission />
        <Research />
        <Arena />
        <Enter />
      </main>
    </div>
  );
}
