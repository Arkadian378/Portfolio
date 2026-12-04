'use client';
// PLACEHOLDER temporaneo: verrà sostituito dalla ClassicView accademica completa.
import { bio, publicationsByYear } from '@/data/research';
import { useCyberStore } from '@/store/useCyberStore';

export default function ClassicView() {
  const setClassicMode = useCyberStore((s) => s.setClassicMode);
  return (
    <main className="mx-auto max-w-3xl bg-white p-8 text-slate-900">
      <button onClick={() => setClassicMode(false)} className="text-sm underline">Back to 3D</button>
      <h1 className="mt-4 text-3xl font-semibold">{bio.name}</h1>
      <ul className="mt-6 space-y-2">
        {publicationsByYear().map((p) => (
          <li key={p.id}>{p.title} — {p.venueShort}</li>
        ))}
      </ul>
    </main>
  );
}
