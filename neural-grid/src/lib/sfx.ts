/**
 * Suoni HUD sintetizzati con Web Audio: nessun file da scaricare, ~0 KB.
 * Volume basso e suoni brevi per non stancare. Il contesto audio parte solo
 * dopo la prima interazione dell'utente (requisito dei browser).
 */

export type SfxName = 'hover' | 'click' | 'zone' | 'open' | 'close' | 'type' | 'toggle';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let lastHover = 0;

const MASTER_VOLUME = 0.12;

export function setSfxEnabled(v: boolean) {
  enabled = v;
  if (master && ctx) master.gain.setTargetAtTime(v ? MASTER_VOLUME : 0, ctx.currentTime, 0.02);
}

/** Da chiamare su un gesto dell'utente (pointerdown/keydown). */
export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? MASTER_VOLUME : 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number, delay = 0) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, gain: number, from: number, to: number) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 3;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export function sfx(name: SfxName) {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  switch (name) {
    case 'hover': {
      const now = performance.now();
      if (now - lastHover < 45) return; // niente "mitragliate" passando su liste
      lastHover = now;
      tone(2400, 0.03, 'square', 0.12);
      break;
    }
    case 'click':
      tone(880, 0.06, 'square', 0.25, 1320);
      break;
    case 'toggle':
      tone(660, 0.05, 'triangle', 0.3);
      tone(990, 0.07, 'triangle', 0.3, undefined, 0.05);
      break;
    case 'zone':
      noise(0.45, 0.5, 400, 3200);
      tone(220, 0.35, 'sine', 0.25, 440);
      break;
    case 'open':
      tone(523, 0.07, 'triangle', 0.3);
      tone(784, 0.07, 'triangle', 0.3, undefined, 0.06);
      tone(1046, 0.12, 'triangle', 0.25, undefined, 0.12);
      break;
    case 'close':
      tone(784, 0.07, 'triangle', 0.25, 392);
      break;
    case 'type':
      tone(1800 + Math.random() * 600, 0.015, 'square', 0.08);
      break;
  }
}
