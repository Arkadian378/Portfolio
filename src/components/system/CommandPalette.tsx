'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Boxes,
  FileText,
  Mail,
  Power,
  Play,
  Radio,
  Search,
  Type,
  User,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import {
  agentReplays,
  bio,
  collaborators,
  contacts,
  getProjectById,
  getPublicationById,
  newsByDate,
  projects,
  publications,
} from '@/data/research';
import { PALETTE, ZONES, ZONE_CONFIG, useCyberStore } from '@/store/useCyberStore';
import { ZONE_ICONS, copyText } from '@/components/hud/primitives';
import { sfx } from '@/lib/sfx';

interface Command {
  id: string;
  group: 'NAVIGATE' | 'PAPERS' | 'PROJECTS' | 'REPLAYS' | 'NEWS' | 'PEOPLE' | 'ACTIONS';
  label: string;
  hint?: string;
  keywords?: string;
  icon: LucideIcon;
  color?: string;
  run: () => void;
}

/** Fuzzy match "a sottosequenza" con bonus per lettere consecutive e inizio parola. */
function score(query: string, text: string): number {
  if (!query) return 1;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return 100 - t.indexOf(q);
  let ti = 0;
  let s = 0;
  let streak = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return 0;
    streak = found === ti ? streak + 1 : 0;
    s += 1 + streak * 2 + (found === 0 || t[found - 1] === ' ' ? 3 : 0);
    ti = found + 1;
  }
  return s;
}

export default function CommandPalette() {
  const open = useCyberStore((s) => s.paletteOpen);

  // Ctrl/⌘+K ovunque.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const s = useCyberStore.getState();
        s.setPaletteOpen(!s.paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Montato solo quando è aperto: ogni apertura riparte con query vuota.
  return open ? <PaletteDialog /> : null;
}

function PaletteDialog() {
  const setOpen = useCyberStore((s) => s.setPaletteOpen);
  const soundEnabled = useCyberStore((s) => s.soundEnabled);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const s = () => useCyberStore.getState();
    const go = (fn: () => void) => () => {
      s().setClassicMode(false);
      fn();
    };
    return [
      ...ZONES.map<Command>((z) => ({
        id: `zone-${z}`,
        group: 'NAVIGATE',
        label: `Go to ${ZONE_CONFIG[z].label}`,
        hint: ZONE_CONFIG[z].description,
        icon: ZONE_ICONS[z],
        color: ZONE_CONFIG[z].color,
        run: go(() => s().enterGrid(z)),
      })),
      ...publications.flatMap<Command>((p) => [
        {
          id: `paper-${p.id}`,
          group: 'PAPERS',
          label: p.title,
          hint: `${p.venueShort} · open in terminal`,
          keywords: `${p.authors.join(' ')} ${p.tags.join(' ')} ${p.venue}`,
          icon: FileText,
          color: p.featured ? PALETTE.magenta : PALETTE.cyan,
          run: go(() => s().selectPaper(p)),
        },
        {
          id: `page-${p.id}`,
          group: 'PAPERS',
          label: `${p.title} — full page`,
          hint: `/papers/${p.id}`,
          keywords: `page ${p.tags.join(' ')}`,
          icon: ArrowRight,
          // Navigazione completa voluta: smonta il Canvas WebGL in modo pulito (con <Link> drei <Html> lancia errori).
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          run: () => window.location.assign(`/papers/${p.id}`),
        },
      ]),
      ...projects.map<Command>((p) => ({
        id: `project-${p.id}`,
        group: 'PROJECTS',
        label: p.title,
        hint: p.summary,
        keywords: p.stack.join(' '),
        icon: Boxes,
        color: PALETTE.violetLight,
        run: go(() => s().selectProject(p)),
      })),
      ...agentReplays.map<Command>((r) => ({
        id: `replay-${r.id}`,
        group: 'REPLAYS',
        label: `Play: ${r.title}`,
        hint: r.env,
        keywords: `video replay agents ${r.tags.join(' ')}`,
        icon: Play,
        color: PALETTE.magenta,
        run: go(() => s().playReplay(r.id, true)),
      })),
      ...newsByDate().map<Command>((n) => ({
        id: `news-${n.date}-${n.text.slice(0, 12)}`,
        group: 'NEWS',
        label: n.text,
        hint: n.date,
        keywords: `news ${n.kind}`,
        icon: Radio,
        run: go(() => {
          const paper = n.paperId ? getPublicationById(n.paperId) : undefined;
          const project = n.projectId ? getProjectById(n.projectId) : undefined;
          if (paper) s().selectPaper(paper);
          else if (project) s().selectProject(project);
          else if (n.link) window.open(n.link, '_blank');
          else s().enterGrid('hub');
        }),
      })),
      ...collaborators().map<Command>((c) => ({
        id: `person-${c.name}`,
        group: 'PEOPLE',
        label: c.name,
        hint: `${c.papers.length} joint paper${c.papers.length > 1 ? 's' : ''}`,
        icon: User,
        run: go(() => {
          s().enterGrid('collab');
          s().selectAuthor(c.name);
        }),
      })),
      {
        id: 'act-skills-guess',
        group: 'ACTIONS',
        label: 'Play: guess my skill build',
        keywords: 'skills game matrix',
        icon: ZONE_ICONS.skills,
        color: ZONE_CONFIG.skills.color,
        run: go(() => s().openSkillMatrix('guess')),
      },
      {
        id: 'act-skills-view',
        group: 'ACTIONS',
        label: 'Open skill matrix',
        keywords: 'skills competences tree',
        icon: ZONE_ICONS.skills,
        color: ZONE_CONFIG.skills.color,
        run: go(() => s().openSkillMatrix('explore')),
      },
      {
        id: 'act-classic',
        group: 'ACTIONS',
        label: 'Toggle classic text mode',
        icon: Type,
        run: () => s().toggleClassicMode(),
      },
      {
        id: 'act-sound',
        group: 'ACTIONS',
        label: soundEnabled ? 'Mute HUD sounds' : 'Enable HUD sounds',
        icon: soundEnabled ? VolumeX : Volume2,
        run: () => s().toggleSound(),
      },
      {
        id: 'act-email',
        group: 'ACTIONS',
        label: 'Copy email address',
        hint: contacts.email,
        icon: Mail,
        run: () => void copyText(contacts.email),
      },
      {
        id: 'act-cv',
        group: 'ACTIONS',
        label: 'Download CV',
        icon: FileText,
        run: () => window.open(bio.cvUrl, '_blank'),
      },
      {
        id: 'act-intro',
        group: 'ACTIONS',
        label: 'Back to intro',
        icon: Power,
        run: go(() => s().exitToLanding()),
      },
    ];
  }, [soundEnabled]);

  const results = useMemo(() => {
    return commands
      .map((c) => ({ c, s: Math.max(score(query, c.label) * 2, score(query, `${c.hint ?? ''} ${c.keywords ?? ''}`)) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => (query ? b.s - a.s : 0))
      .slice(0, 40)
      .map((r) => r.c);
  }, [commands, query]);

  const runAt = (i: number) => {
    const cmd = results[i];
    if (!cmd) return;
    setOpen(false);
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runAt(index);
    }
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-cyber-bg/70 px-4 pt-[12vh] font-mono backdrop-blur-sm animate-[fade-in_0.15s_ease-out]"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-xl animate-[modal-in_0.25s_cubic-bezier(.2,.9,.3,1.2)] border border-cyber-cyan/40 bg-[#07070f]/95 shadow-[0_0_60px_#00F0FF22]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search size={16} className="text-cyber-cyan" />
          <span className="text-cyber-cyan">&gt;</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
              sfx('type');
            }}
            onKeyDown={onKeyDown}
            placeholder="search papers, projects, people, actions…"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
          />
          <kbd className="border border-white/20 px-1.5 py-0.5 text-[10px] text-white/40">ESC</kbd>
        </div>

        <ul ref={listRef} id="palette-list" role="listbox" className="max-h-[55vh] overflow-y-auto py-2">
          {results.length === 0 && <li className="px-4 py-6 text-center text-xs tracking-widest text-white/40">NO_MATCH</li>}
          {results.map((c, i) => {
            const header = c.group !== results[i - 1]?.group ? c.group : null;
            const active = i === index;
            return (
              <li key={c.id}>
                {header && <div className="px-4 pt-3 pb-1 text-[9px] tracking-[0.35em] text-white/30">{header}</div>}
                <div
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={active}
                  data-index={i}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => runAt(i)}
                  className={`mx-2 flex cursor-pointer items-center gap-3 px-3 py-2 text-sm transition-colors ${
                    active ? 'bg-cyber-cyan/10 text-white' : 'text-white/70'
                  }`}
                  style={{ boxShadow: active ? `inset 2px 0 0 ${c.color ?? PALETTE.cyan}` : undefined }}
                >
                  <c.icon size={15} style={{ color: c.color ?? PALETTE.cyan }} className="shrink-0" />
                  <span className="truncate">{c.label}</span>
                  {c.hint && <span className="ml-auto hidden max-w-[40%] truncate text-[10px] text-white/35 sm:block">{c.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-4 border-t border-white/10 px-4 py-2 text-[10px] tracking-widest text-white/30">
          <span>↑↓ NAVIGATE</span>
          <span>↵ RUN</span>
          <span className="ml-auto">CTRL/⌘ + K</span>
        </div>
      </div>
    </div>
  );
}
