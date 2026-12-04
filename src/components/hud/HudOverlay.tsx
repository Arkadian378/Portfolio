'use client';
// PLACEHOLDER temporaneo: verrà sostituito dall'HUD completo.
import { useCyberStore } from '@/store/useCyberStore';

export default function HudOverlay() {
  const toggleClassicMode = useCyberStore((s) => s.toggleClassicMode);
  return (
    <div className="pointer-events-none fixed inset-0 z-10 font-mono">
      <button
        onClick={toggleClassicMode}
        className="pointer-events-auto absolute top-4 right-4 border border-cyber-cyan px-3 py-1 text-xs text-cyber-cyan"
      >
        [ CLASSIC_TEXT_MODE ]
      </button>
    </div>
  );
}
