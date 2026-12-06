'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Award, Check, Code, Copy, ExternalLink, X } from 'lucide-react';
import { publications, type ExternalLinks, type Project, type Publication } from '@/data/research';
import { PALETTE, useCyberStore } from '@/store/useCyberStore';
import { HoloPanel, SectionTitle, copyText } from './primitives';

function useEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
}

function ModalShell({
  onClose,
  labelledBy,
  color,
  children,
}: {
  onClose: () => void;
  labelledBy: string;
  color?: string;
  children: ReactNode;
}) {
  useEscape(onClose);
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-cyber-bg/60 p-4 font-mono backdrop-blur-sm animate-[fade-in_0.25s_ease-out]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className="w-full max-w-2xl animate-[modal-in_0.4s_cubic-bezier(.2,.9,.3,1.2)]" onClick={(e) => e.stopPropagation()}>
        <HoloPanel className="max-h-[85vh] overflow-y-auto p-6 md:p-8" color={color}>
          <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-cyber-magenta" aria-label="Close">
            <X size={20} />
          </button>
          {children}
        </HoloPanel>
      </div>
    </div>
  );
}

function LinkButtons({ links }: { links: ExternalLinks }) {
  const items = [
    { href: links.arxiv, label: 'ARXIV', icon: ExternalLink },
    { href: links.github, label: 'CODE', icon: Code },
    { href: links.project, label: 'PROJECT', icon: ExternalLink },
    { href: links.huggingface, label: 'HF MODEL', icon: ExternalLink },
    { href: links.video, label: 'VIDEO', icon: ExternalLink },
    { href: links.pdf, label: 'PDF', icon: ExternalLink },
  ].filter((l): l is { href: string; label: string; icon: typeof Code } => Boolean(l.href));

  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {items.map((l) => (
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
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {tags.map((t) => (
        <span key={t} className="bg-cyber-violet/25 px-2 py-0.5 text-[10px] tracking-widest text-[#b98bff]">
          #{t.toUpperCase().replace(/\s/g, '_')}
        </span>
      ))}
    </div>
  );
}

export function PaperModal({ paper }: { paper: Publication }) {
  const closePaper = useCyberStore((s) => s.closePaper);
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const [copied, setCopied] = useState(false);

  const idx = publications.findIndex((p) => p.id === paper.id);
  const go = (d: number) => selectPaper(publications[(idx + d + publications.length) % publications.length]);

  const copyBibtex = async () => {
    await copyText(paper.bibtex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ModalShell onClose={closePaper} labelledBy="paper-title">
      <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] tracking-[0.25em]">
        <span className="border border-cyber-magenta px-2 py-0.5 text-cyber-magenta">{paper.venueShort}</span>
        {paper.award && (
          <span className="flex items-center gap-1 text-yellow-300">
            <Award size={12} /> {paper.award.toUpperCase()}
          </span>
        )}
        <span className="text-white/40">{paper.venueType.toUpperCase()}</span>
        <span className="ml-auto mr-8 text-white/30">
          {String(idx + 1).padStart(2, '0')}/{String(publications.length).padStart(2, '0')}
        </span>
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

      <Tags tags={paper.tags} />
      <div className="flex flex-wrap items-start gap-2">
        {/* <a> e non <Link>: navigazione completa, così il Canvas WebGL viene smontato in modo pulito. */}
        <a
          href={`/papers/${paper.id}`}
          className="mb-5 flex items-center gap-1.5 border border-cyber-magenta bg-cyber-magenta/10 px-3 py-1.5 text-[11px] font-bold tracking-widest text-cyber-magenta transition hover:bg-cyber-magenta hover:text-cyber-bg"
        >
          FULL_PAGE <ArrowRight size={12} />
        </a>
        <LinkButtons links={paper.links} />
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
      <pre className="mb-5 overflow-x-auto border border-white/10 bg-black/60 p-3 text-[11px] leading-relaxed text-emerald-300/90">{paper.bibtex}</pre>

      <div className="flex justify-between text-[11px] tracking-[0.25em]">
        <button onClick={() => go(-1)} className="text-white/50 transition hover:text-cyber-cyan">
          ← PREV_PAPER
        </button>
        <button onClick={() => go(1)} className="text-white/50 transition hover:text-cyber-cyan">
          NEXT_PAPER →
        </button>
      </div>
    </ModalShell>
  );
}

export function ProjectModal({ project }: { project: Project }) {
  const closeProject = useCyberStore((s) => s.closeProject);
  const color = project.status === 'active' ? PALETTE.cyan : PALETTE.violetLight;

  return (
    <ModalShell onClose={closeProject} labelledBy="project-title" color={color}>
      <div className="mb-3 flex items-center gap-3 text-[11px] tracking-[0.25em]">
        <span className="border px-2 py-0.5" style={{ borderColor: color, color }}>
          {project.status.toUpperCase()}
        </span>
        <span className="text-white/40">{project.year}</span>
      </div>
      <h2 id="project-title" className="mb-2 text-2xl font-bold text-white" style={{ textShadow: `0 0 16px ${color}66` }}>
        {project.title}
      </h2>
      <p className="mb-5 text-sm text-cyber-magenta">{project.summary}</p>

      {project.metrics && (
        <div className="mb-5 grid grid-cols-3 gap-2">
          {project.metrics.map((m) => (
            <div key={m.label} className="border border-white/10 bg-white/[0.03] p-3 text-center">
              <div className="text-xl font-bold" style={{ color, textShadow: `0 0 10px ${color}` }}>
                {m.value}
              </div>
              <div className="text-[9px] tracking-[0.25em] text-white/50">{m.label.toUpperCase()}</div>
            </div>
          ))}
        </div>
      )}

      <SectionTitle code=">>" color={color}>
        DESCRIPTION
      </SectionTitle>
      <p className="mb-5 font-sans text-sm leading-relaxed text-white/85">{project.description}</p>

      <SectionTitle code=">>" color={color}>
        STACK
      </SectionTitle>
      <div className="mb-5 flex flex-wrap gap-2">
        {project.stack.map((s) => (
          <span key={s} className="border border-white/15 px-2 py-1 text-[11px] text-white/80">
            {s}
          </span>
        ))}
      </div>
      <Tags tags={project.tags} />
      <LinkButtons links={project.links} />
    </ModalShell>
  );
}
