'use client';

import { useEffect } from 'react';
import { useCyberStore } from '@/store/useCyberStore';
import { setSfxEnabled, sfx, unlockAudio } from '@/lib/sfx';

/**
 * Collega gli eventi dell'interfaccia ai suoni HUD, senza toccare i singoli componenti:
 * - hover/click su bottoni e link (delegazione sul document)
 * - cambio zona, apertura/chiusura modali e palette (sottoscrizione allo store)
 * - hover sulle isole 3D (hoveredZone)
 */
export default function SoundManager() {
  useEffect(() => {
    // Preferenza salvata (default: attivo).
    try {
      const saved = localStorage.getItem('ng-sound');
      if (saved === '0' && useCyberStore.getState().soundEnabled) useCyberStore.getState().toggleSound();
    } catch {}

    const unlock = () => unlockAudio();
    const isInteractive = (t: EventTarget | null) =>
      t instanceof Element ? t.closest('button, a, [role="button"], [role="option"]') : null;

    let lastHovered: Element | null = null;
    const over = (e: PointerEvent) => {
      const el = isInteractive(e.target);
      if (el && el !== lastHovered && e.pointerType === 'mouse') sfx('hover');
      lastHovered = el;
    };
    const click = (e: MouseEvent) => {
      if (isInteractive(e.target)) sfx('click');
    };

    document.addEventListener('pointerdown', unlock, { capture: true });
    document.addEventListener('keydown', unlock, { capture: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('click', click, { capture: true });

    const unsub = useCyberStore.subscribe((s, prev) => {
      setSfxEnabled(s.soundEnabled);
      if (s.soundEnabled !== prev.soundEnabled && s.soundEnabled) sfx('toggle');
      if (s.phase === 'grid' && (s.activeZone !== prev.activeZone || prev.phase !== 'grid')) sfx('zone');
      if ((s.selectedPaper && s.selectedPaper !== prev.selectedPaper) || (s.selectedProject && s.selectedProject !== prev.selectedProject)) sfx('open');
      if ((!s.selectedPaper && prev.selectedPaper) || (!s.selectedProject && prev.selectedProject)) sfx('close');
      if (s.paletteOpen !== prev.paletteOpen) sfx(s.paletteOpen ? 'open' : 'close');
      if (s.hoveredZone && s.hoveredZone !== prev.hoveredZone) sfx('hover');
      if (s.activeReplay !== prev.activeReplay || s.isClassicMode !== prev.isClassicMode) sfx('toggle');
    });
    setSfxEnabled(useCyberStore.getState().soundEnabled);

    return () => {
      unsub();
      document.removeEventListener('pointerdown', unlock, { capture: true });
      document.removeEventListener('keydown', unlock, { capture: true });
      document.removeEventListener('pointerover', over);
      document.removeEventListener('click', click, { capture: true });
    };
  }, []);

  return null;
}
