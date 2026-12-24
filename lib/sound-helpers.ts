export type ChessSoundKind = "move" | "reply" | "capture" | "check" | "game-over";

let context: AudioContext | undefined;
const sounds = new Map<ChessSoundKind, AudioBuffer>();

function makeSound(ctx: AudioContext, kind: ChessSoundKind) {
  const duration = kind === "game-over" ? 1.35 : kind === "check" ? .85 : .45;
  const buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // Each impact excites a short, bright piece sound and a lower board resonance.
  function strike(start: number, pitch: number, level: number, pan: number) {
    const offset = Math.floor(start * ctx.sampleRate);
    let noise = 0;
    for (let i = offset; i < buffer.length; i++) {
      const t = (i - offset) / ctx.sampleRate;
      const phase = 2 * Math.PI * pitch * t;
      noise = .64 * noise + .36 * (Math.random() * 2 - 1);
      const attack = noise * Math.exp(-185 * t) * 2.7;
      const wood = Math.sin(phase) * Math.exp(-43 * t)
        + .68 * Math.sin(phase * 2.34) * Math.exp(-66 * t)
        + .34 * Math.sin(phase * 5.12) * Math.exp(-110 * t);
      const board = .65 * Math.sin(2 * Math.PI * 164 * t) * Math.exp(-29 * t);
      const sample = level * (attack + wood + board) * Math.min(1, t * 3100);
      left[i] += sample * (1 - pan);
      right[i] += sample * (1 + pan);
    }
  }

  function bell(start: number, pitch: number, level: number) {
    const offset = Math.floor(start * ctx.sampleRate);
    for (let i = offset; i < buffer.length; i++) {
      const t = (i - offset) / ctx.sampleRate;
      const phase = 2 * Math.PI * pitch * t;
      const ring = Math.sin(phase) + .32 * Math.sin(phase * 2.01) * Math.exp(-8 * t)
        + .14 * Math.sin(phase * 4.13) * Math.exp(-15 * t);
      const note = level * ring * Math.exp(-9 * t) * Math.min(1, t * 180);
      left[i] += note;
      right[i] += note;
    }
  }

  if (kind === "capture") {
    strike(0, 840, .13, -.22);
    strike(.052, 535, .19, .1);
    strike(.093, 312, .22, .16);
  } else {
    const reply = kind === "reply";
    strike(0, reply ? 690 : 805, .065, reply ? .12 : -.12);
    strike(.022, reply ? 365 : 445, .21, reply ? -.08 : .08);
  }
  if (kind === "check") {
    bell(.075, 659.25, .088);
    bell(.165, 987.77, .075);
  }
  if (kind === "game-over") {
    [293.66, 440, 587.33, 739.99, 880].forEach((hz, i) => bell(.085 + i * .105, hz, .095 - i * .008));
  }

  // Quiet, staggered early reflections widen the sound without a long echo.
  const delay = Math.round(.026 * ctx.sampleRate);
  for (let i = delay + 75; i < buffer.length; i++) {
    left[i] += right[i - delay] * .18;
    right[i] += left[i - delay - 75] * .16;
  }
  return buffer;
}

export function playChessSound(kind: ChessSoundKind, muted: boolean): void {
  if (muted || typeof window === "undefined" || !window.AudioContext) return;
  const ctx = context ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  if (!sounds.has(kind)) sounds.set(kind, makeSound(ctx, kind));
  const source = ctx.createBufferSource();
  source.buffer = sounds.get(kind)!;
  source.connect(ctx.destination);
  source.start();
}
