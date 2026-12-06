import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Award, Code, ExternalLink, FileText, PlayCircle } from 'lucide-react';
import { bio, getPublicationById, publications, publicationsByYear } from '@/data/research';
import CopyBibtexButton from '@/components/hud/CopyBibtexButton';

/**
 * Pagina dedicata per ogni paper: Server Component statico (SSG), leggero (niente WebGL),
 * indicizzabile da Google e condivisibile. Stessi dati di research.ts.
 */

export function generateStaticParams() {
  return publications.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<'/papers/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const paper = getPublicationById(id);
  if (!paper) return {};
  const description = paper.tldr ?? paper.abstract.slice(0, 160);
  return {
    title: `${paper.title} — ${bio.name}`,
    description,
    authors: paper.authors.map((name) => ({ name })),
    openGraph: { title: paper.title, description, type: 'article' },
    // Meta tag per Google Scholar.
    other: {
      citation_title: paper.title,
      citation_author: paper.authors,
      citation_publication_date: String(paper.year),
      citation_conference_title: paper.venue,
      ...(paper.links.pdf ? { citation_pdf_url: paper.links.pdf } : {}),
    },
  };
}

export default async function PaperPage({ params }: PageProps<'/papers/[id]'>) {
  const { id } = await params;
  const paper = getPublicationById(id);
  if (!paper) notFound();

  const all = publicationsByYear();
  const idx = all.findIndex((p) => p.id === paper.id);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const related = publications
    .filter((p) => p.id !== paper.id && p.tags.some((t) => paper.tags.includes(t)))
    .slice(0, 3);

  const links = [
    { href: paper.links.arxiv, label: 'arXiv', icon: FileText },
    { href: paper.links.pdf, label: 'PDF', icon: FileText },
    { href: paper.links.github, label: 'Code', icon: Code },
    { href: paper.links.project, label: 'Project page', icon: ExternalLink },
    { href: paper.links.video, label: 'Video', icon: PlayCircle },
    { href: paper.links.huggingface, label: 'HF Model', icon: ExternalLink },
  ].filter((l): l is { href: string; label: string; icon: typeof Code } => Boolean(l.href));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: paper.title,
    author: paper.authors.map((name) => ({ '@type': 'Person', name })),
    datePublished: String(paper.year),
    isPartOf: paper.venue,
    abstract: paper.abstract,
    url: paper.links.arxiv,
  };

  return (
    <div className="paper-page min-h-dvh bg-cyber-bg text-slate-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="sticky top-0 z-10 border-b border-white/5 bg-cyber-bg/80 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4 font-mono text-[11px] tracking-[0.25em]">
          <Link href="/#publications" className="flex items-center gap-2 text-cyber-cyan hover:text-white">
            <ArrowLeft size={14} /> BACK_TO_GRID
          </Link>
          <span className="hidden text-white/40 sm:inline">
            {bio.name.toUpperCase()} / PAPERS / {String(idx + 1).padStart(2, '0')}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-14">
        <div className="mb-6 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.25em]">
          <span className="border border-cyber-magenta px-2 py-0.5 text-cyber-magenta">{paper.venueShort}</span>
          {paper.award && (
            <span className="flex items-center gap-1 text-yellow-300">
              <Award size={12} /> {paper.award.toUpperCase()}
            </span>
          )}
          <span className="text-white/40">{paper.venue}</span>
        </div>

        <h1 className="mb-6 text-3xl leading-tight font-bold text-white md:text-5xl" style={{ textShadow: '0 0 30px #00F0FF33' }}>
          {paper.title}
        </h1>

        <p className="mb-8 text-base text-white/60">
          {paper.authors.map((a, i) => (
            <span key={a}>
              <span className={a === paper.highlightAuthor ? 'font-semibold text-cyber-cyan' : ''}>{a}</span>
              {i < paper.authors.length - 1 && ', '}
            </span>
          ))}
        </p>

        {links.length > 0 && (
          <div className="mb-12 flex flex-wrap gap-2 font-mono print:hidden">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 border border-cyber-cyan/50 px-4 py-2 text-xs tracking-widest text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg hover:shadow-[0_0_20px_#00F0FF66]"
              >
                <l.icon size={14} /> {l.label.toUpperCase()}
              </a>
            ))}
          </div>
        )}

        {paper.tldr && (
          <div className="mb-12 border-l-2 border-cyber-magenta bg-cyber-magenta/5 px-5 py-4">
            <div className="mb-1 font-mono text-[10px] tracking-[0.3em] text-cyber-magenta">TL;DR</div>
            <p className="text-lg text-white">{paper.tldr}</p>
          </div>
        )}

        {paper.results && (
          <section className="mb-12 grid grid-cols-2 gap-3 md:grid-cols-3">
            {paper.results.map((r) => (
              <div key={r.label} className="border border-white/10 bg-white/[0.02] p-5">
                <div className="font-mono text-3xl font-bold text-cyber-cyan" style={{ textShadow: '0 0 14px #00F0FF88' }}>
                  {r.value}
                </div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.25em] text-white/50">{r.label.toUpperCase()}</div>
              </div>
            ))}
          </section>
        )}

        <section className="mb-12">
          <h2 className="mb-4 font-mono text-xs tracking-[0.35em] text-cyber-cyan">01 // ABSTRACT</h2>
          <p className="text-lg leading-relaxed text-white/85">{paper.abstract}</p>
        </section>

        {paper.contributions && (
          <section className="mb-12">
            <h2 className="mb-4 font-mono text-xs tracking-[0.35em] text-cyber-cyan">02 // CONTRIBUTIONS</h2>
            <ol className="space-y-3">
              {paper.contributions.map((c, i) => (
                <li key={c} className="flex gap-4 text-white/80">
                  <span className="font-mono text-cyber-magenta">{String(i + 1).padStart(2, '0')}</span>
                  {c}
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="mb-12">
          <h2 className="mb-4 font-mono text-xs tracking-[0.35em] text-cyber-cyan">03 // FIGURES</h2>
          {/* Sostituisci con <Image src="/papers/<id>/fig1.png" … /> */}
          <div className="grid aspect-[16/7] place-items-center border border-dashed border-white/15 bg-[linear-gradient(#7000FF14_1px,transparent_1px),linear-gradient(90deg,#7000FF14_1px,transparent_1px)] bg-[size:24px_24px] font-mono text-[11px] tracking-[0.3em] text-white/30">
            FIGURE_PLACEHOLDER · public/papers/{paper.id}/fig1.png
          </div>
        </section>

        <section className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs tracking-[0.35em] text-cyber-cyan">04 // CITE</h2>
            <CopyBibtexButton bibtex={paper.bibtex} />
          </div>
          <pre className="overflow-x-auto border border-white/10 bg-black/60 p-4 font-mono text-xs leading-relaxed text-emerald-300/90">{paper.bibtex}</pre>
        </section>

        {related.length > 0 && (
          <section className="mb-12 print:hidden">
            <h2 className="mb-4 font-mono text-xs tracking-[0.35em] text-cyber-cyan">05 // RELATED</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} href={`/papers/${r.id}`} className="group border border-white/10 p-4 transition hover:-translate-y-1 hover:border-cyber-cyan">
                  <div className="mb-2 font-mono text-[10px] tracking-widest text-cyber-magenta">{r.venueShort}</div>
                  <div className="text-sm leading-snug text-white/80 group-hover:text-white">{r.title}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <nav className="flex justify-between border-t border-white/10 pt-6 font-mono text-[11px] tracking-[0.2em] print:hidden" aria-label="Paper navigation">
          {prev ? (
            <Link href={`/papers/${prev.id}`} className="flex items-center gap-2 text-white/50 hover:text-cyber-cyan">
              <ArrowLeft size={14} /> {prev.venueShort}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/papers/${next.id}`} className="flex items-center gap-2 text-white/50 hover:text-cyber-cyan">
              {next.venueShort} <ArrowRight size={14} />
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
}
