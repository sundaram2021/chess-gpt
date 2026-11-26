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

function playTone(
  ctx: AudioContext,
  frequency: number,
  endFrequency: number,
  durationSec: number,
  volume: number,
  type: OscillatorType,
  delaySec = 0,
): void {
  const startTime = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);
  osc.frequency.exponentialRampToValueAtTime(endFrequency, startTime + durationSec);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.02);
}

export function playChessSound(kind: ChessSoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (kind) {
    case "move":
      playTone(ctx, 210, 115, 0.065, 0.14, "triangle");
      break;
    case "capture":
      playTone(ctx, 290, 95, 0.085, 0.2, "triangle");
      playTone(ctx, 165, 78, 0.07, 0.12, "sine", 0.02);
      break;
    case "check":
      playTone(ctx, 520, 440, 0.11, 0.14, "sine");
      playTone(ctx, 660, 580, 0.13, 0.12, "sine", 0.09);
      break;
    case "game-over":
      playTone(ctx, 392, 370, 0.16, 0.13, "sine");
      playTone(ctx, 494, 470, 0.18, 0.12, "sine", 0.13);
      playTone(ctx, 587, 560, 0.28, 0.13, "sine", 0.27);
      break;
  }
}
