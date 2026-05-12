/**
 * Safari-friendly notification tone: Web Audio only, no external URLs.
 * Must call `unlockNotificationAudio()` from a user gesture before sound is audible.
 */

let sharedCtx: AudioContext | null = null;

function soundDebug(message: string): void {
  if (process.env.NODE_ENV !== "development") return;
  console.info(message);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AC =
      window.AudioContext ||
      (
        window as unknown as {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;
    if (!AC) return null;
    if (!sharedCtx || sharedCtx.state === "closed") {
      sharedCtx = new AC();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/** Peak gain per tone (~0.08–0.15 range). */
const TONE_PEAK = 0.12;

/**
 * Short two-tone “ring” (~0.18s @ 880Hz, gap, ~0.22s @ 660Hz). No loop.
 */
function scheduleTwoToneRingtone(ctx: AudioContext, t0: number): void {
  const bus = ctx.createGain();
  bus.connect(ctx.destination);
  const eps = 0.0001;
  bus.gain.setValueAtTime(eps, t0);
  bus.gain.linearRampToValueAtTime(1, t0 + 0.02);
  bus.gain.linearRampToValueAtTime(1, t0 + 0.55);
  bus.gain.linearRampToValueAtTime(eps, t0 + 0.72);

  const dur1 = 0.18;
  const gap = 0.085;
  const dur2 = 0.22;

  const tTone1 = t0;
  const g1 = ctx.createGain();
  g1.connect(bus);
  g1.gain.setValueAtTime(eps, tTone1);
  g1.gain.linearRampToValueAtTime(TONE_PEAK, tTone1 + 0.014);
  g1.gain.linearRampToValueAtTime(eps, tTone1 + dur1);

  const o1 = ctx.createOscillator();
  o1.type = "sine";
  o1.frequency.setValueAtTime(880, tTone1);
  o1.connect(g1);
  o1.start(tTone1);
  o1.stop(tTone1 + dur1 + 0.015);

  const tTone2 = tTone1 + dur1 + gap;
  const g2 = ctx.createGain();
  g2.connect(bus);
  g2.gain.setValueAtTime(eps, tTone2);
  g2.gain.linearRampToValueAtTime(TONE_PEAK * 0.95, tTone2 + 0.016);
  g2.gain.linearRampToValueAtTime(eps, tTone2 + dur2);

  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.setValueAtTime(660, tTone2);
  o2.connect(g2);
  o2.start(tTone2);
  o2.stop(tTone2 + dur2 + 0.018);
}

/**
 * Resume + play a short buffer in the same call stack as the gesture (Safari).
 * Call from pointerdown / click / keydown only.
 */
export async function unlockNotificationAudio(): Promise<boolean> {
  soundDebug("audio unlock attempted");
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    void ctx.resume();

    const rate = ctx.sampleRate;
    const frames = Math.max(128, Math.floor(rate * 0.04));
    const buf = ctx.createBuffer(1, frames, rate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = 0.00015 * Math.sin((2 * Math.PI * 880 * i) / rate);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.055;
    src.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime + 0.001;
    src.start(t);
    src.stop(t + buf.duration);

    await ctx.resume();
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });

    const ok = ctx.state === "running";
    if (ok) soundDebug("audio unlocked");
    return ok;
  } catch {
    return false;
  }
}

/** True if the shared context exists and is running (e.g. after a prior unlock this session). */
export function isNotificationAudioRunning(): boolean {
  return sharedCtx != null && sharedCtx.state === "running";
}

/**
 * One short ringtone (no loop). Silent until `unlockNotificationAudio()` has run in a gesture.
 */
export function playSoftNotificationChime(): void {
  soundDebug("attempting notification sound");
  void (async () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) {
        soundDebug("notification sound blocked");
        return;
      }
      void ctx.resume();
      await ctx.resume();

      if (ctx.state !== "running") {
        soundDebug("notification sound blocked");
        return;
      }

      const t0 = ctx.currentTime + 0.015;
      scheduleTwoToneRingtone(ctx, t0);
      soundDebug("notification sound played");
    } catch {
      soundDebug("notification sound blocked");
    }
  })();
}
