import { isSoundMuted, playWin } from "@/lib/card-engine/sound";

let boardAudioCtx: AudioContext | null = null;

function getBoardAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (isSoundMuted()) return null;

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!boardAudioCtx) {
    boardAudioCtx = new AudioContextClass();
  }
  if (boardAudioCtx.state === "suspended") {
    boardAudioCtx.resume().catch(() => {});
  }
  return boardAudioCtx;
}

/**
 * Soft wooden piece placement click.
 */
export function playPieceMove(): void {
  const ctx = getBoardAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);

  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

/**
 * Crisp percussive capture thud.
 */
export function playCapture(): void {
  const ctx = getBoardAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(62, now + 0.085);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, now);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/**
 * Tense sharp double-ping when King is in check.
 */
export function playCheck(): void {
  const ctx = getBoardAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [740, 987.77].forEach((freq, idx) => {
    const start = now + idx * 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.17);
  });
}

/**
 * Double wooden slide for castling.
 */
export function playCastle(): void {
  playPieceMove();
  if (typeof window !== "undefined") {
    window.setTimeout(() => playPieceMove(), 75);
  }
}

/**
 * Game over chime (reuses Web Audio win chord or subtle low cadence).
 */
export function playGameOver(won: boolean): void {
  if (won) {
    playWin();
    return;
  }

  const ctx = getBoardAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [392, 349.23, 293.66].forEach((freq, idx) => {
    const start = now + idx * 0.1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.1, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}
