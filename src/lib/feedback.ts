// Feedback sensorial: som sintetizado (WebAudio, zero assets) + háptico nativo
export type FeedbackKind = 'tap' | 'toggle' | 'success' | 'warn' | 'error' | 'tick';

const LS_SOUND = 'parvus_sound';
const LS_HAPTIC = 'parvus_haptic';

let ctx: AudioContext | null = null;
const reduce = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

export const prefs = {
  get sound(): boolean {
    try {
      return localStorage.getItem(LS_SOUND) === '1'; // padrão OFF
    } catch {
      return false;
    }
  },
  set sound(v: boolean) {
    try {
      localStorage.setItem(LS_SOUND, v ? '1' : '0');
    } catch {}
  },
  get haptic(): boolean {
    try {
      return localStorage.getItem(LS_HAPTIC) !== '0'; // padrão ON
    } catch {
      return true;
    }
  },
  set haptic(v: boolean) {
    try {
      localStorage.setItem(LS_HAPTIC, v ? '1' : '0');
    } catch {}
  },
};

function blip(freq: number, dur: number, gain = 0.04, type: OscillatorType = 'sine', at = 0) {
  if (typeof window === 'undefined') return;
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    // audio context safety
  }
}

const SOUND: Record<FeedbackKind, () => void> = {
  tap: () => blip(1800, 0.025, 0.025, 'triangle'), // "tic" seco de tecla
  tick: () => blip(2400, 0.012, 0.015, 'square'), // scroll de tabs / slider
  toggle: () => {
    blip(1200, 0.03, 0.03);
    blip(1600, 0.03, 0.025, 'sine', 0.035);
  },
  success: () => {
    blip(660, 0.09, 0.035);
    blip(990, 0.14, 0.03, 'sine', 0.07);
  },
  warn: () => blip(440, 0.12, 0.035, 'triangle'),
  error: () => {
    blip(300, 0.08, 0.04, 'square');
    blip(220, 0.12, 0.035, 'square', 0.09);
  },
};

const HAPTIC: Record<FeedbackKind, number | number[]> = {
  tap: 8,
  tick: 4,
  toggle: [6, 30, 6],
  success: [10, 40, 18],
  warn: [20, 60, 20],
  error: [30, 50, 30, 50, 30],
};

export function feedback(kind: FeedbackKind = 'tap') {
  try {
    if (prefs.haptic && !reduce() && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(HAPTIC[kind]);
    }
    if (prefs.sound) {
      SOUND[kind]();
    }
  } catch {
    /* nunca quebrar UI por feedback */
  }
}
