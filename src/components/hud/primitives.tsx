'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, Boxes, CircuitBoard, Clapperboard, Cpu, Share2, User } from 'lucide-react';
import { PALETTE, type Zone } from '@/store/useCyberStore';

/** Pannello "vetro olografico" con angoli tagliati e bordi neon. */
export function HoloPanel({
  children,
  color = PALETTE.cyan,
  className = '',
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative border bg-[#05050A]/75 backdrop-blur-md ${className}`}
      style={{
        borderColor: `${color}55`,
        boxShadow: `0 0 24px ${color}22, inset 0 0 24px ${color}0d`,
        clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))',
      }}
    >
      <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2" style={{ borderColor: color }} />
      <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2" style={{ borderColor: color }} />
      {children}
    </div>
  );
}

export function SectionTitle({ code, children, color = PALETTE.cyan }: { code: string; children: ReactNode; color?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase" style={{ color }}>
      <span className="opacity-50">{code}</span>
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${color}aa, transparent)` }} />
      <span style={{ textShadow: `0 0 8px ${color}` }}>{children}</span>
    </div>
  );
}

export const ZONE_ICONS: Record<Zone, typeof Cpu> = {
  hub: Cpu,
  publications: BookOpen,
  projects: Boxes,
  replays: Clapperboard,
  collab: Share2,
  skills: CircuitBoard,
  about: User,
};

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEF';

/**
 * Effetto "decrypt": il testo appare come caratteri casuali che si stabilizzano.
 * Si riattiva ogni volta che `trigger` cambia (es. quando la sezione entra in vista).
 */
export function ScrambleText({ text, trigger = true, className = '' }: { text: string; trigger?: boolean; className?: string }) {
  const [out, setOut] = useState(text);
  const frame = useRef(0);

  useEffect(() => {
    if (!trigger) return;
    let raf = 0;
    frame.current = 0;
    const total = 28;
    const tick = () => {
      frame.current++;
      const revealed = Math.floor((frame.current / total) * text.length);
      setOut(
        text
          .split('')
          .map((ch, i) => (i < revealed || ch === ' ' ? ch : GLYPHS[(i * 7 + frame.current * 3) % GLYPHS.length]))
          .join(''),
      );
      if (frame.current < total) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, trigger]);

  return (
    <span className={className} aria-label={text}>
      {out}
    </span>
  );
}

/** Contatore animato da 0 al valore. */
export function CountUp({ to, trigger, suffix = '' }: { to: number; trigger: boolean; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 1400, 1);
      setV(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, trigger]);
  return (
    <>
      {v}
      {suffix}
    </>
  );
}

/** Copia negli appunti con fallback per contesti http. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

/** True sotto i 768px (telefono). Aggiornato al resize/rotazione. */
export function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return mobile;
}
