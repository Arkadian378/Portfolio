'use client';

/**
 * Entry point della Home.
 * È un Client Component perché in Next.js (App Router) `dynamic(..., { ssr: false })`
 * è consentito solo lato client. Metadata e font restano in layout.tsx (Server Component).
 *
 * Fasi:
 *  · landing → intro a scroll (Landing) sopra al Canvas fisso; la camera scende fino all'hub
 *  · grid    → navigazione libera tra le zone con HUD
 *  · classic → vista testuale; la scena resta montata ma ferma (frameloop "never")
 */
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useCyberStore, zoneFromHash } from '@/store/useCyberStore';
import ClassicView from '@/components/classic/ClassicView';

// Il Canvas WebGL non deve mai essere renderizzato sul server → niente errori di hydration.
const Scene = dynamic(() => import('@/components/canvas/Scene'), {
  ssr: false,
  loading: () => <BootLoader />,
});
const HudOverlay = dynamic(() => import('@/components/hud/HudOverlay'), { ssr: false });
const Landing = dynamic(() => import('@/components/landing/Landing'), { ssr: false });
const CommandPalette = dynamic(() => import('@/components/system/CommandPalette'), { ssr: false });
const SoundManager = dynamic(() => import('@/components/system/SoundManager'), { ssr: false });

function BootLoader() {
  const setClassicMode = useCyberStore((s) => s.setClassicMode);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-bg font-mono text-cyber-cyan">
      <div className="flex flex-col items-center gap-3">
        <span className="h-1 w-48 overflow-hidden bg-cyber-cyan/10">
          <span className="block h-full w-1/3 animate-[boot_1.2s_ease-in-out_infinite] bg-cyber-cyan shadow-[0_0_12px_#00F0FF]" />
        </span>
        <p className="text-xs tracking-[0.3em] uppercase">Initialising neural grid…</p>
        {/* Compare dopo 8s solo via CSS: se la grafica 3D non parte, si passa alla versione testo. */}
        <button
          onClick={() => setClassicMode(true)}
          className="mt-6 border border-cyber-cyan/40 px-4 py-2 text-[10px] tracking-[0.25em] opacity-0 animate-[fade-in_0.6s_ease-out_8s_forwards] hover:bg-cyber-cyan hover:text-cyber-bg"
        >
          TAKING TOO LONG? → TEXT MODE
        </button>
      </div>
    </div>
  );
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Home() {
  const isClassicMode = useCyberStore((s) => s.isClassicMode);
  const phase = useCyberStore((s) => s.phase);

  useEffect(() => {
    const { setClassicMode, enterGrid } = useCyberStore.getState();
    // Fallback automatico: niente WebGL o "reduce motion" → vista classica.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hasWebGL() || prefersReducedMotion) setClassicMode(true);
    // Link diretto a una zona (es. /#publications) → salta l'intro, anche se la pagina è già aperta.
    const fromHash = () => {
      const zone = zoneFromHash(location.hash);
      if (zone && useCyberStore.getState().phase === 'landing') enterGrid(zone);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  // Una volta montata, la scena 3D resta montata e viene solo nascosta:
  // il ritorno dalla Classic view è istantaneo e si evitano errori di unmount dei portali <Html>.
  const [has3D, setHas3D] = useState(!isClassicMode);
  if (!isClassicMode && !has3D) setHas3D(true);

  return (
    <>
      <SoundManager />
      <CommandPalette />
      {isClassicMode && <ClassicView />}
      {has3D && (
        <div className={`relative w-full bg-cyber-bg ${isClassicMode ? 'hidden' : ''}`} aria-hidden={isClassicMode}>
          <Scene />
          {phase === 'landing' ? (
            <Landing />
          ) : (
            <main className="h-dvh overflow-hidden">
              <HudOverlay />
              <h1 className="sr-only">Research portfolio — Reinforcement Learning &amp; Multi-Agent RL</h1>
            </main>
          )}
        </div>
      )}
    </>
  );
}
