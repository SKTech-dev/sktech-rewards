function safeVibrate(pattern: number | number[]): void {
  if (typeof navigator === "undefined") return;
  if (typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore restricted/unsupported vibration calls
  }
}

export function hapticTap(): void {
  safeVibrate(10);
}

export function hapticSnap(): void {
  safeVibrate(16);
}

export function hapticTrump(): void {
  safeVibrate([18, 25, 22]);
}

export function hapticWin(): void {
  safeVibrate([20, 40, 25, 40, 40]);
}
