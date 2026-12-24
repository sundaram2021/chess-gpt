export type ChessSoundKind = "move" | "capture" | "check" | "game-over";

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

// Blend a short contact transient with the decaying resonances of a wooden board.
function knock(ctx: AudioContext, start: number, pitch: number, volume: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .16), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / ctx.sampleRate;
    const phase = 2 * Math.PI * pitch * t;
    const click = (Math.random() - .5) * Math.exp(-480 * t);
    const body = Math.sin(phase) * Math.exp(-45 * t);
    const rim = Math.sin(phase * 2.71) * Math.exp(-90 * t);
    samples[i] = volume * (click + body + .48 * rim);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(start);
}

function chime(ctx: AudioContext, start: number, frequency: number) {
  const tone = ctx.createOscillator();
  tone.frequency.value = frequency;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(.075, start + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + .55);
  tone.connect(envelope).connect(ctx.destination);
  tone.start(start);
  tone.stop(start + .56);
}

export function playChessSound(kind: ChessSoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (kind === "capture") {
    knock(ctx, now, 540, .19);
    knock(ctx, now + .075, 234, .32);
    return;
  }
  knock(ctx, now, 325 + Math.random() * 30, .24);
  if (kind === "check") chime(ctx, now + .06, 784);
  if (kind === "game-over") {
    [392, 494, 587, 784].forEach((hz, i) => chime(ctx, now + .09 * (i + 1), hz));
  }
}
