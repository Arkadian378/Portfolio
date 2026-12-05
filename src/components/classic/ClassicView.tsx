'use client';

import { Box, Download, Mail, Printer } from 'lucide-react';
import { bio, contacts, projects, publicationsByYear, type Publication } from '@/data/research';
import { useCyberStore } from '@/store/useCyberStore';

function Authors({ paper }: { paper: Publication }) {
  return (
    <>
      {paper.authors.map((a, i) => (
        <span key={a}>
          {a === paper.highlightAuthor ? <strong className="font-semibold text-slate-900">{a}</strong> : a}
          {i < paper.authors.length - 1 && ', '}
        </span>
      ))}
    </>
  );
}

function PaperLinks({ paper }: { paper: Publication }) {
  const links = [
    ['arXiv', paper.links.arxiv],
    ['Code', paper.links.github],
    ['Project', paper.links.project],
    ['Video', paper.links.video],
  ].filter((l): l is [string, string] => Boolean(l[1]));

  return (
    <span className="space-x-3 print:hidden">
      {links.map(([label, href]) => (
        <a key={label} href={href} target="_blank" rel="noreferrer" className="text-sky-700 underline-offset-2 hover:underline">
          [{label}]
        </a>
      ))}
      <button
        onClick={() => navigator.clipboard?.writeText(paper.bibtex)}
        className="text-sky-700 underline-offset-2 hover:underline"
      >
        [BibTeX]
      </button>
    </span>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-12 break-inside-avoid-page">
      <h2 id={`${id}-title`} className="mb-4 border-b border-slate-200 pb-2 text-sm font-semibold tracking-wider text-slate-500 uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function ClassicView() {
  const setClassicMode = useCyberStore((s) => s.setClassicMode);
  const papers = publicationsByYear();
  const years = [...new Set(papers.map((p) => p.year))];

  return (
    <div className="min-h-dvh bg-white font-sans text-slate-700 antialiased">
      <div className="sticky top-0 z-10 border-b border-slate-100 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3 text-sm">
          <nav className="flex gap-5 text-slate-500" aria-label="Sections">
            <a href="#publications" className="hover:text-slate-900">Publications</a>
            <a href="#projects" className="hover:text-slate-900">Projects</a>
            <a href="#cv" className="hover:text-slate-900">CV</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              <Printer size={14} /> Print
            </button>
            <button
              onClick={() => setClassicMode(false)}
              className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 font-mono text-xs text-white hover:bg-slate-700"
            >
              <Box size={14} /> 3D mode
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-6 py-14 print:py-0">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{bio.name}</h1>
          <p className="mt-2 text-lg text-slate-600">
            {bio.role} · {bio.affiliation}
          </p>
          <p className="mt-6 leading-relaxed">{bio.summary}</p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href={`mailto:${contacts.email}`} className="flex items-center gap-1.5 text-sky-700 hover:underline">
              <Mail size={14} /> {contacts.email}
            </a>
            <a href={contacts.googleScholar} className="text-sky-700 hover:underline">Google Scholar</a>
            <a href={contacts.github} className="text-sky-700 hover:underline">GitHub</a>
            {contacts.linkedin && <a href={contacts.linkedin} className="text-sky-700 hover:underline">LinkedIn</a>}
            <a href={bio.cvUrl} className="flex items-center gap-1.5 text-sky-700 hover:underline print:hidden">
              <Download size={14} /> CV (PDF)
            </a>
          </div>
        </header>

        <Section id="interests" title="Research interests">
          <ul className="flex flex-wrap gap-2">
            {bio.interests.map((i) => (
              <li key={i} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{i}</li>
            ))}
          </ul>
        </Section>

        <Section id="publications" title="Publications">
          {years.map((y) => (
            <div key={y} className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-slate-400">{y}</h3>
              <ol className="space-y-5">
                {papers
                  .filter((p) => p.year === y)
                  .map((p) => (
                    <li key={p.id} className="break-inside-avoid">
                      <p className="font-medium text-slate-900">
                        <a href={`/papers/${p.id}`} className="hover:underline">
                          {p.title}
                        </a>
                        {p.award && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">{p.award}</span>}
                      </p>
                      <p className="text-sm"><Authors paper={p} /></p>
                      <p className="text-sm">
                        <em>{p.venue}</em> ({p.venueShort}) <PaperLinks paper={p} />
                      </p>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </Section>

        <Section id="projects" title="Projects & software">
          <ul className="space-y-4">
            {projects.map((p) => (
              <li key={p.id} className="break-inside-avoid">
                <p className="font-medium text-slate-900">
                  {p.links.github ? <a href={p.links.github} className="hover:underline">{p.title}</a> : p.title}
                  <span className="ml-2 text-sm font-normal text-slate-400">{p.year}</span>
                </p>
                <p className="text-sm">{p.description}</p>
                <p className="mt-1 text-xs text-slate-400">{p.stack.join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="cv" title="Education & experience">
          <ul className="space-y-4">
            {[...bio.education, ...bio.experience].map((e) => (
              <li key={e.role + e.period} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
                <span className="text-sm text-slate-400">{e.period}</span>
                <div>
                  <p className="font-medium text-slate-900">{e.role}</p>
                  <p className="text-sm">{e.institution}, {e.location}</p>
                  {e.description && <p className="text-sm text-slate-500">{e.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <footer className="mt-16 border-t border-slate-100 pt-6 text-xs text-slate-400">
          © {new Date().getFullYear()} {bio.name}
        </footer>
      </main>
    </div>
  );
}
