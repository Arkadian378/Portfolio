'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from './primitives';

export default function CopyBibtexButton({ bibtex }: { bibtex: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await copyText(bibtex);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="flex items-center gap-1.5 border border-cyber-magenta bg-cyber-magenta/10 px-3 py-1.5 font-mono text-[11px] font-bold tracking-widest text-cyber-magenta transition hover:bg-cyber-magenta hover:text-cyber-bg print:hidden"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'COPIED' : 'COPY BIBTEX'}
    </button>
  );
}
