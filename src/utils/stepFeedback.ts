export type StepFeedbackKind = 'step' | 'swap' | 'return' | 'crash';

let sharedAudioCtx: AudioContext | null = null;
let lastFeedbackMs = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number,
  delaySec = 0
) {
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + durationSec);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peakGain, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.01);
}

export function triggerStepFeedback(kind: StepFeedbackKind, enabled: boolean): void {
  if (!enabled) return;

  const now = Date.now();
  if (now - lastFeedbackMs < 40) return;
  lastFeedbackMs = now;

  // Web Audio crisp synthesized beep
  try {
    const ctx = getAudioContext();
    if (ctx) {
      if (kind === 'swap') {
        playTone(ctx, 480, 620, 0.055, 'sine', 0.07, 0);
        playTone(ctx, 680, 860, 0.065, 'triangle', 0.075, 0.045);
      } else if (kind === 'return') {
        playTone(ctx, 620, 880, 0.09, 'sine', 0.07, 0);
      } else if (kind === 'crash') {
        playTone(ctx, 220, 120, 0.16, 'sawtooth', 0.08, 0);
      } else {
        playTone(ctx, 540, 640, 0.045, 'sine', 0.055, 0);
      }
    }
  } catch {
    // Ignore Web Audio errors when blocked before gesture
  }

  // Device haptic vibration (where supported by browser/OS)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (kind === 'swap') navigator.vibrate([18, 20, 22]);
      else if (kind === 'return') navigator.vibrate([22, 18, 28]);
      else if (kind === 'crash') navigator.vibrate([65, 30, 65]);
      else navigator.vibrate(16);
    }
  } catch {
    // Ignore vibration errors
  }
}
