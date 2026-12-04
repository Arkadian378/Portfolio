'use client';

/**
 * Entry point della Home.
 * È un Client Component perché in Next.js (App Router) `dynamic(..., { ssr: false })`
 * è consentito solo lato client. Metadata e font restano in layout.tsx (Server Component).
 */
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useCyberStore } from '@/store/useCyberStore';
import ClassicView from '@/components/classic/ClassicView';

// Il Canvas WebGL non deve mai essere renderizzato sul server → niente errori di hydration.
const Scene = dynamic(() => import('@/components/canvas/Scene'), {
  ssr: false,
  loading: () => <BootLoader />,
});

// Anche l'HUD dipende da window/clipboard e dallo stato della scena: solo client.
const HudOverlay = dynamic(() => import('@/components/hud/HudOverlay'), { ssr: false });

function BootLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-cyber-bg font-mono text-cyber-cyan">
      <div className="flex flex-col items-center gap-3">
        <span className="h-1 w-48 overflow-hidden bg-cyber-cyan/10">
          <span className="block h-full w-1/3 animate-[boot_1.2s_ease-in-out_infinite] bg-cyber-cyan shadow-[0_0_12px_#00F0FF]" />
        </span>
        <p className="text-xs tracking-[0.3em] uppercase">Initialising neural grid…</p>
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
  const setClassicMode = useCyberStore((s) => s.setClassicMode);

  // Fallback automatico: niente WebGL o "reduce motion" → vista classica.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hasWebGL() || prefersReducedMotion) setClassicMode(true);
  }, [setClassicMode]);

  // Una volta montata, la scena 3D resta montata e viene solo nascosta:
  // il ritorno dalla Classic view è istantaneo e si evitano errori di unmount dei portali <Html>.
  const [has3D, setHas3D] = useState(!isClassicMode);
  if (!isClassicMode && !has3D) setHas3D(true);

  return (
    <>
      {isClassicMode && <ClassicView />}
      {has3D && (
        <main
          className={`relative h-dvh w-full overflow-hidden bg-cyber-bg ${isClassicMode ? 'hidden' : ''}`}
          aria-hidden={isClassicMode}
        >
          <Scene />
          <HudOverlay />
          {/* Contenuto testuale per screen reader e crawler mentre la scena 3D è attiva. */}
          <h1 className="sr-only">Research portfolio — Reinforcement Learning &amp; Multi-Agent RL</h1>
        </main>
      )}
    </>
  );
}
