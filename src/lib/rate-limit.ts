const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_WRONG_ATTEMPTS = 5;

const globalForRateLimit = globalThis as unknown as {
  taskClaimFailures?: Map<string, number[]>;
};

const failureStore =
  globalForRateLimit.taskClaimFailures ?? new Map<string, number[]>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.taskClaimFailures = failureStore;
}

function getKey(userId: string, taskId: string): string {
  return `${userId}:${taskId}`;
}

function pruneTimestamps(timestamps: number[], now: number): number[] {
  const cutoff = now - WINDOW_MS;
  return timestamps.filter((ts) => ts > cutoff);
}

export interface RateLimitStatus {
  limited: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export function checkTaskClaimRateLimit(
  userId: string,
  taskId: string
): RateLimitStatus {
  const now = Date.now();
  const key = getKey(userId, taskId);
  const recent = pruneTimestamps(failureStore.get(key) ?? [], now);

  if (recent.length === 0) {
    failureStore.delete(key);
    return { limited: false, retryAfterSeconds: 0, remaining: MAX_WRONG_ATTEMPTS };
  }

  failureStore.set(key, recent);

  if (recent.length >= MAX_WRONG_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    );
    return { limited: true, retryAfterSeconds, remaining: 0 };
  }

  return {
    limited: false,
    retryAfterSeconds: 0,
    remaining: MAX_WRONG_ATTEMPTS - recent.length,
  };
}

export function recordFailedTaskClaim(
  userId: string,
  taskId: string
): RateLimitStatus {
  const now = Date.now();
  const key = getKey(userId, taskId);
  const recent = pruneTimestamps(failureStore.get(key) ?? [], now);
  recent.push(now);
  failureStore.set(key, recent);

  if (recent.length >= MAX_WRONG_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    );
    return { limited: true, retryAfterSeconds, remaining: 0 };
  }

  return {
    limited: false,
    retryAfterSeconds: 0,
    remaining: MAX_WRONG_ATTEMPTS - recent.length,
  };
}

export function clearTaskClaimRateLimit(userId: string, taskId: string): void {
  failureStore.delete(getKey(userId, taskId));
}
