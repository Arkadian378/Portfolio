'use client';

import { useState } from 'react';
import { Award, BookOpen, FlaskConical, GraduationCap, Megaphone, Mic, Presentation, Rocket, Sparkles, type LucideIcon } from 'lucide-react';
import {
  getProjectById,
  getPublicationById,
  newsByDate,
  timelineByDate,
  type NewsItem,
  type NewsKind,
  type TimelineKind,
} from '@/data/research';
import { PALETTE, useCyberStore } from '@/store/useCyberStore';

// ─── News ───────────────────────────────────────────────────────────────────

export const NEWS_STYLE: Record<NewsKind, { label: string; color: string; icon: LucideIcon }> = {
  paper: { label: 'PAPER', color: PALETTE.cyan, icon: BookOpen },
  talk: { label: 'TALK', color: PALETTE.violetLight, icon: Mic },
  award: { label: 'AWARD', color: '#F5C542', icon: Award },
  release: { label: 'RELEASE', color: PALETTE.magenta, icon: Rocket },
  event: { label: 'LOG', color: 'rgba(255,255,255,0.6)', icon: Megaphone },
};

/** "2026-11-20" → "20.11.26" */
export const shortDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return [d, m, y?.slice(2)].filter(Boolean).join('.');
};

/** Apre il paper/progetto collegato alla news, oppure il link esterno. */
export function openNews(n: NewsItem) {
  const s = useCyberStore.getState();
  const paper = n.paperId ? getPublicationById(n.paperId) : undefined;
  const project = n.projectId ? getProjectById(n.projectId) : undefined;
  if (paper) s.selectPaper(paper);
  else if (project) s.selectProject(project);
  else if (n.link) window.open(n.link, '_blank', 'noreferrer');
}

const hasTarget = (n: NewsItem) => Boolean(n.paperId || n.projectId || n.link);

export function NewsFeed({ limit = 3 }: { limit?: number }) {
  const all = newsByDate();
  const [expanded, setExpanded] = useState(false);
  const list = expanded ? all : all.slice(0, limit);
  return (
    <div>
      <ul className="space-y-1.5">
        {list.map((n, i) => {
          const st = NEWS_STYLE[n.kind];
          const clickable = hasTarget(n);
          return (
            <li key={n.date + n.text} className="animate-[fade-in_0.4s_ease-out]" style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'backwards' }}>
              <button
                onClick={() => clickable && openNews(n)}
                className={`group flex w-full gap-2.5 border-l-2 px-2.5 py-1.5 text-left transition ${clickable ? 'hover:bg-white/5' : 'cursor-default'}`}
                style={{ borderColor: `${st.color}88` }}
              >
                <st.icon size={13} className="mt-0.5 shrink-0" style={{ color: st.color }} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[9px] tracking-[0.2em]">
                    <span style={{ color: st.color }}>{st.label}</span>
                    <span className="text-white/35">{shortDate(n.date)}</span>
                    {i === 0 && !expanded && <span className="animate-pulse text-cyber-magenta">NEW</span>}
                  </span>
                  <span className={`block text-xs leading-snug ${clickable ? 'text-white/85 group-hover:text-white' : 'text-white/70'}`}>
                    {n.text}
                    {clickable && <span className="ml-1 text-white/30 group-hover:text-cyber-cyan">›</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {all.length > limit && (
        <button onClick={() => setExpanded((e) => !e)} className="mt-2 text-[10px] tracking-[0.25em] text-white/40 transition hover:text-cyber-cyan">
          {expanded ? '▲ COLLAPSE' : `▼ ALL ${all.length} TRANSMISSIONS`}
        </button>
      )}
    </div>
  );
}

/** Nastro che scorre in basso (desktop). Si ferma al passaggio del mouse. */
export function NewsTicker() {
  const items = newsByDate().slice(0, 6);
  if (!items.length) return null;
  const row = (dup: boolean) =>
    items.map((n) => {
      const st = NEWS_STYLE[n.kind];
      return (
        <button
          key={(dup ? 'b-' : 'a-') + n.date + n.text}
          onClick={() => hasTarget(n) && openNews(n)}
          tabIndex={dup ? -1 : 0}
          aria-hidden={dup || undefined}
          className="mx-6 inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition hover:text-white"
        >
          <span style={{ color: st.color }}>[{st.label}]</span>
          <span className="text-white/35">{shortDate(n.date)}</span>
          <span>{n.text}</span>
        </button>
      );
    });
  return (
    <div className="news-ticker pointer-events-auto relative flex h-6 items-center overflow-hidden border-y border-cyber-cyan/15 bg-black/40 font-mono text-[10px] tracking-[0.12em] text-white/60 backdrop-blur-sm">
      <span className="relative z-10 flex h-full shrink-0 items-center gap-1.5 bg-cyber-magenta px-2.5 font-bold tracking-[0.25em] text-cyber-bg">
        <Sparkles size={11} /> NEWS
      </span>
      <div className="news-ticker-track flex">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

// ─── Timeline ───────────────────────────────────────────────────────────────

export const TIMELINE_STYLE: Record<TimelineKind, { label: string; color: string; icon: LucideIcon }> = {
  education: { label: 'EDU', color: PALETTE.violetLight, icon: GraduationCap },
  lab: { label: 'LAB', color: PALETTE.cyan, icon: FlaskConical },
  conference: { label: 'CONF', color: PALETTE.magenta, icon: Presentation },
  award: { label: 'AWARD', color: '#F5C542', icon: Award },
  teaching: { label: 'TEACH', color: 'rgba(255,255,255,0.7)', icon: Mic },
};

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmtStamp = (s: string) => {
  if (s === 'present') return 'NOW';
  const [y, m] = s.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};
export const fmtPeriod = (start: string, end?: string) => (end ? `${fmtStamp(start)} — ${fmtStamp(end)}` : fmtStamp(start));

export function Timeline() {
  const events = timelineByDate();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ol className="relative ml-2">
      {/* Binario luminoso */}
      <span className="timeline-rail absolute bottom-1 left-[5px] top-1 w-px" />
      {events.map((e, i) => {
        const st = TIMELINE_STYLE[e.kind];
        const year = e.start.slice(0, 4);
        const showYear = i === 0 || events[i - 1].start.slice(0, 4) !== year;
        const isOpen = open === e.id;
        const live = e.end === 'present';
        return (
          <li key={e.id} className="pb-3 pl-6 animate-[fade-in_0.5s_ease-out]" style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'backwards' }}>
            {showYear && <div className="-ml-6 mb-1.5 bg-transparent pl-5 font-mono text-[10px] tracking-[0.35em] text-white/30">{year}</div>}
            <div className="relative">
              <span
                className={`absolute -left-6 top-0.5 h-[11px] w-[11px] rotate-45 border ${live ? 'animate-pulse' : ''}`}
                style={{ borderColor: st.color, background: isOpen || live ? st.color : PALETTE.bg, boxShadow: `0 0 8px ${st.color}` }}
              />
              <button onClick={() => setOpen(isOpen ? null : e.id)} className="group w-full text-left" aria-expanded={isOpen}>
                <div className="flex items-center gap-2 text-[9px] tracking-[0.2em]">
                  <st.icon size={11} style={{ color: st.color }} />
                  <span style={{ color: st.color }}>{st.label}</span>
                  <span className="text-white/40">{fmtPeriod(e.start, e.end)}</span>
                </div>
                <div className="text-xs text-white/90 group-hover:text-white">{e.title}</div>
                <div className="text-[11px] text-white/45">
                  {e.place}
                  {e.location ? ` · ${e.location}` : ''}
                </div>
              </button>
            </div>
            {isOpen && (e.description || e.link) && (
              <div className="mt-1 border-l border-white/10 pl-2 text-[11px] leading-relaxed text-white/60 animate-[fade-in_0.3s_ease-out]">
                {e.description}
                {e.link && (
                  <a href={e.link} target="_blank" rel="noreferrer" className="ml-1 text-cyber-cyan hover:underline">
                    link ›
                  </a>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
