'use client';

import { useEffect, useRef, useState } from 'react';
import { PALETTE, ZONE_CONFIG, cameraInput, useCyberStore } from '@/store/useCyberStore';

type Mode = 'idle' | 'link' | 'zone' | 'drag';

/**
 * Mirino HUD che sostituisce il cursore nella griglia.
 * - punto centrale istantaneo + anello che insegue con ritardo (lerp)
 * - si allarga su bottoni/link, si "aggancia" alle isole mostrando il nome della zona
 * - durante il drag diventa una croce di orbita
 * Posizione aggiornata via rAF + transform: nessun re-render a ogni movimento.
 * Disattivato su touch screen.
 */
export default function CyberCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const hoveredZone = useCyberStore((s) => s.hoveredZone);
  // In Classic mode l'HUD resta montato ma nascosto: il mirino va spento.
  const isClassicMode = useCyberStore((s) => s.isClassicMode);
  const [enabled, setEnabled] = useState(false);
  const [overLink, setOverLink] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const update = () => setEnabled(fine.matches);
    update();
    fine.addEventListener('change', update);
    return () => fine.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || isClassicMode) return;
    document.documentElement.classList.add('cyber-cursor-on');

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...target };
    let raf = 0;
    let visible = false;

    const move = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible && dot.current && ring.current) {
        visible = true;
        dot.current.style.opacity = '1';
        ring.current.style.opacity = '1';
      }
      const el = e.target instanceof Element ? e.target.closest('button, a, [role="button"], input, select') : null;
      setOverLink(!!el);
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => {
      visible = false;
      if (dot.current && ring.current) {
        dot.current.style.opacity = '0';
        ring.current.style.opacity = '0';
      }
    };

    const tick = () => {
      ringPos.x += (target.x - ringPos.x) * 0.18;
      ringPos.y += (target.y - ringPos.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      if (label.current) label.current.style.transform = `translate3d(${ringPos.x + 28}px, ${ringPos.y - 8}px, 0)`;
      setDragging(cameraInput.dragging && cameraInput.dragDistance > 6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cyber-cursor-on');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
    };
  }, [enabled, isClassicMode]);

  if (!enabled || isClassicMode) return null;

  const mode: Mode = dragging ? 'drag' : hoveredZone ? 'zone' : overLink ? 'link' : 'idle';
  const color = mode === 'zone' && hoveredZone ? ZONE_CONFIG[hoveredZone].color : mode === 'drag' ? PALETTE.magenta : PALETTE.cyan;
  const size = { idle: 30, link: 44, zone: 58, drag: 38 }[mode] * (pressed ? 0.8 : 1);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden>
      {/* Anello / mirino */}
      <div ref={ring} className="absolute top-0 left-0 opacity-0 transition-opacity">
        <div
          className="relative transition-all duration-300 ease-out"
          style={{
            width: size,
            height: size,
            border: `1px solid ${color}`,
            borderRadius: mode === 'zone' ? '2px' : '50%',
            transform: `translate(-50%, -50%) rotate(${mode === 'zone' ? 45 : mode === 'drag' ? 90 : 0}deg)`,
            boxShadow: `0 0 12px ${color}66, inset 0 0 8px ${color}33`,
          }}
        >
          {/* Tacche del mirino */}
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className="absolute top-1/2 left-1/2 h-px transition-all duration-300"
              style={{
                width: mode === 'drag' ? 10 : 6,
                background: color,
                transform: `rotate(${deg}deg) translateX(${size / 2 - 2}px)`,
                transformOrigin: '0 0',
              }}
            />
          ))}
        </div>
      </div>

      {/* Etichetta zona */}
      <div ref={label} className="absolute top-0 left-0">
        <div
          className="font-mono text-[10px] tracking-[0.25em] whitespace-nowrap transition-all duration-300"
          style={{
            color,
            textShadow: `0 0 8px ${color}`,
            opacity: mode === 'zone' || mode === 'drag' ? 1 : 0,
            transform: `translateX(${mode === 'zone' || mode === 'drag' ? 0 : -6}px)`,
          }}
        >
          {mode === 'drag' ? '◀ ORBIT ▶' : hoveredZone ? `[ ${ZONE_CONFIG[hoveredZone].label} ]` : ''}
        </div>
      </div>

      {/* Punto centrale */}
      <div ref={dot} className="absolute top-0 left-0 opacity-0">
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
    </div>
  );
}
