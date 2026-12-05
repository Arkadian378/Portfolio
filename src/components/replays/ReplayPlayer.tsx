'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { agentReplays, getProjectById, getPublicationById, isGif, type AgentReplay } from '@/data/research';
import { PALETTE, useCyberStore } from '@/store/useCyberStore';

const fmt = (t: number) => {
  if (!Number.isFinite(t)) return '--:--';
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
};

const SPEEDS = [0.5, 1, 2] as const;

function useActiveReplay() {
  const activeId = useCyberStore((s) => s.activeReplay);
  const index = Math.max(0, agentReplays.findIndex((r) => r.id === activeId));
  return { clip: agentReplays[index] as AgentReplay | undefined, index };
}

/** Schermo con cornice CRT, overlay HUD e controlli. */
function Screen({ large = false, onExpand }: { large?: boolean; onExpand?: () => void }) {
  const { clip, index } = useActiveReplay();
  const playReplay = useCyberStore((s) => s.playReplay);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  // Cambiando clip si riparte da capo, in play.
  const [prevId, setPrevId] = useState(clip?.id);
  if (prevId !== clip?.id) {
    setPrevId(clip?.id);
    setPlaying(true);
    setTime({ cur: 0, dur: 0 });
  }

  useEffect(() => {
    if (video.current) video.current.playbackRate = speed;
  }, [speed, clip?.id]);

  if (!clip) return <div className="aspect-video border border-white/10 bg-black/60" />;
  const gif = isGif(clip.src);
  const step = (d: number) => playReplay(agentReplays[(index + d + agentReplays.length) % agentReplays.length].id);

  const toggle = () => {
    const v = video.current;
    if (gif || !v) return setPlaying((p) => !p);
    if (v.paused) void v.play();
    else v.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = video.current;
    if (!v || !time.dur) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - r.left) / r.width) * time.dur;
  };

  const pct = time.dur ? (time.cur / time.dur) * 100 : 0;
  const iconBtn = 'flex h-7 w-7 items-center justify-center border border-white/15 text-white/70 transition hover:border-cyber-magenta hover:text-cyber-magenta';

  return (
    <div>
      <div className="replay-screen relative aspect-video overflow-hidden border bg-black" style={{ borderColor: `${PALETTE.magenta}66`, boxShadow: `0 0 24px ${PALETTE.magenta}22, inset 0 0 40px #000` }}>
        <div key={clip.id} className="absolute inset-0 animate-[replay-glitch_0.55s_steps(6)]">
          {gif ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={playing || !clip.poster ? clip.src : clip.poster} alt={clip.title} className="h-full w-full object-cover" />
          ) : (
            <video
              ref={video}
              src={clip.src}
              poster={clip.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onClick={toggle}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onLoadedMetadata={(e) => setTime({ cur: 0, dur: e.currentTarget.duration })}
              onTimeUpdate={(e) => setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration })}
              className="h-full w-full cursor-pointer object-cover"
            />
          )}
        </div>
        {/* Overlay HUD */}
        <div className="hud-scanlines pointer-events-none absolute inset-0 opacity-60" />
        <div className="replay-vignette pointer-events-none absolute inset-0" />
        {(['left-1.5 top-1.5 border-l border-t', 'right-1.5 top-1.5 border-r border-t', 'bottom-1.5 left-1.5 border-b border-l', 'bottom-1.5 right-1.5 border-b border-r'] as const).map((c) => (
          <span key={c} className={`pointer-events-none absolute h-3 w-3 border-cyber-magenta ${c}`} />
        ))}
        <div className={`pointer-events-none absolute inset-x-3 top-2 flex items-center justify-between font-mono tracking-[0.2em] ${large ? 'text-xs' : 'text-[9px]'}`}>
          <span className="flex items-center gap-1.5 text-cyber-magenta">
            <span className={`h-1.5 w-1.5 rounded-full bg-cyber-magenta ${playing ? 'animate-pulse' : 'opacity-30'}`} />
            {playing ? 'PLAYBACK' : 'PAUSED'}
          </span>
          <span className="text-white/60">CAM_{String(index + 1).padStart(2, '0')} · {clip.agents} AGENTS</span>
        </div>
        <div className={`pointer-events-none absolute inset-x-3 bottom-2 flex items-center justify-between font-mono tracking-[0.15em] text-white/70 ${large ? 'text-xs' : 'text-[9px]'}`}>
          <span className="truncate pr-2">{clip.env}</span>
          <span className="shrink-0 text-cyber-cyan">{gif ? 'LOOP · GIF' : `${fmt(time.cur)} / ${fmt(time.dur)}`}</span>
        </div>
      </div>

      {/* Controlli */}
      <div className="mt-2 flex items-center gap-1.5">
        <button onClick={() => step(-1)} className={iconBtn} aria-label="Previous clip">
          <SkipBack size={13} />
        </button>
        <button onClick={toggle} className={`${iconBtn} border-cyber-magenta/60 text-cyber-magenta`} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
        <button onClick={() => step(1)} className={iconBtn} aria-label="Next clip">
          <SkipForward size={13} />
        </button>
        <div onClick={seek} className={`group relative mx-1 h-7 flex-1 ${gif ? 'opacity-30' : 'cursor-pointer'}`} role="slider" aria-label="Seek" aria-valuenow={Math.round(pct)}>
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-white/10" />
          <span className="absolute left-0 top-1/2 h-1 -translate-y-1/2 bg-cyber-magenta" style={{ width: `${pct}%`, boxShadow: `0 0 8px ${PALETTE.magenta}` }} />
          <span className="absolute top-1/2 h-3 w-1 -translate-y-1/2 bg-white" style={{ left: `calc(${pct}% - 2px)` }} />
        </div>
        {!gif && (
          <button onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])} className={`${iconBtn} w-10 font-mono text-[10px]`} aria-label="Playback speed">
            {speed}×
          </button>
        )}
        {onExpand && (
          <button onClick={onExpand} className={iconBtn} aria-label="Theater mode">
            <Maximize2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

function ClipInfo() {
  const { clip } = useActiveReplay();
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const selectProject = useCyberStore((s) => s.selectProject);
  if (!clip) return null;
  const paper = clip.paperId ? getPublicationById(clip.paperId) : undefined;
  const project = clip.projectId ? getProjectById(clip.projectId) : undefined;
  return (
    <div key={clip.id} className="mt-3 animate-[fade-in_0.4s_ease-out]">
      <div className="text-sm font-bold text-white">{clip.title}</div>
      <p className="mt-1 text-xs leading-relaxed text-white/65">{clip.description}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {clip.tags.map((t) => (
          <span key={t} className="border border-white/10 px-1.5 py-0.5 text-[9px] tracking-widest text-white/50">
            {t.toUpperCase()}
          </span>
        ))}
      </div>
      {(paper || project) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {paper && (
            <button onClick={() => selectPaper(paper)} className="border border-cyber-cyan/50 px-2 py-1 text-left text-[10px] tracking-wider text-cyber-cyan transition hover:bg-cyber-cyan hover:text-cyber-bg">
              PAPER › {paper.venueShort}
            </button>
          )}
          {project && (
            <button onClick={() => selectProject(project)} className="border border-[#a970ff]/60 px-2 py-1 text-[10px] tracking-wider text-[#a970ff] transition hover:bg-[#a970ff] hover:text-cyber-bg">
              PROJECT › {project.title}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Playlist({ columns = 2 }: { columns?: number }) {
  const { clip } = useActiveReplay();
  const playReplay = useCyberStore((s) => s.playReplay);
  return (
    <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {agentReplays.map((r, i) => {
        const on = r.id === clip?.id;
        return (
          <li key={r.id}>
            <button
              onClick={() => playReplay(r.id)}
              className="group w-full text-left"
              aria-current={on ? 'true' : undefined}
            >
              <div
                className="relative aspect-video overflow-hidden border transition"
                style={{ borderColor: on ? PALETTE.magenta : 'rgba(255,255,255,0.12)', boxShadow: on ? `0 0 12px ${PALETTE.magenta}66` : 'none' }}
              >
                {r.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.poster} alt="" className={`h-full w-full object-cover transition duration-300 ${on ? '' : 'opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0'}`} />
                ) : (
                  <div className="h-full w-full bg-white/5" />
                )}
                <span className="absolute left-1 top-1 bg-black/70 px-1 font-mono text-[8px] tracking-widest text-white/70">CAM_{String(i + 1).padStart(2, '0')}</span>
                {on && <span className="absolute bottom-1 right-1 bg-cyber-magenta px-1 font-mono text-[8px] tracking-widest text-cyber-bg">LIVE</span>}
              </div>
              <div className={`mt-1 truncate text-[10px] tracking-wider ${on ? 'text-cyber-magenta' : 'text-white/60 group-hover:text-white'}`}>{r.title}</div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Modalità cinema: schermo grande sopra tutto, Esc per chiudere. */
function Theater({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#05050A]/90 p-4 font-mono backdrop-blur-md animate-[fade-in_0.3s_ease-out]" onClick={onClose}>
      <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between text-[11px] tracking-[0.3em] text-cyber-magenta">
          <span>03 // REPLAY_THEATER</span>
          <button onClick={onClose} className="flex items-center gap-1 text-white/60 hover:text-white" aria-label="Close">
            ESC <X size={14} />
          </button>
        </div>
        <Screen large />
        <div className="mt-3 grid gap-4 md:grid-cols-[1fr_1.2fr]">
          <ClipInfo />
          <Playlist columns={4} />
        </div>
      </div>
    </div>
  );
}

/** Mini-player completo per il pannello della zona REPLAYS. */
export default function ReplayPlayer() {
  const [theater, setTheater] = useState(false);
  return (
    <>
      {theater ? <div className="flex aspect-video items-center justify-center border border-white/10 text-[10px] tracking-[0.3em] text-white/40">ON THEATER SCREEN</div> : <Screen onExpand={() => setTheater(true)} />}
      <ClipInfo />
      <div className="mt-4 mb-2 text-[10px] tracking-[0.3em] text-white/40">FEED_INDEX · {agentReplays.length} CLIPS</div>
      <Playlist />
      {/* Portale: il pannello ha transform animati che romperebbero position:fixed. */}
      {theater && createPortal(<Theater onClose={() => setTheater(false)} />, document.body)}
    </>
  );
}
