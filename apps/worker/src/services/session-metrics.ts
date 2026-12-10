export interface SessionMetricsSnapshot {
  sessionId: string;
  startedAt: string;
  totalAttempts: number;
  available: number;
  taken: number;
  unknown: number;
  errors: number;
  lastCheckedAt: string | null;
}

interface SessionMetricsState {
  startedAt: string;
  totalAttempts: number;
  available: number;
  taken: number;
  unknown: number;
  errors: number;
  lastCheckedAt: string | null;
}

const metrics = new Map<string, SessionMetricsState>();

export function initializeSessionMetrics(
  sessionId: string
): void {
  if (!sessionId.trim()) {
    throw new Error("INVALID_SESSION_ID");
  }

  if (metrics.has(sessionId)) {
    return;
  }

  metrics.set(sessionId, {
    startedAt: new Date().toISOString(),
    totalAttempts: 0,
    available: 0,
    taken: 0,
    unknown: 0,
    errors: 0,
    lastCheckedAt: null
  });
}

export function recordCheckAttempt(
  sessionId: string
): void {
  const state = getState(sessionId);

  state.totalAttempts++;
}

export function recordCheckResult(
  sessionId: string,
  status: "AVAILABLE" | "TAKEN" | "UNKNOWN",
  checkedAt = new Date().toISOString()
): void {
  const state = getState(sessionId);

  state.lastCheckedAt = checkedAt;

  switch (status) {
    case "AVAILABLE":
      state.available++;
      break;

    case "TAKEN":
      state.taken++;
      break;

    case "UNKNOWN":
      state.unknown++;
      break;
  }
}

export function recordSessionError(
  sessionId: string
): void {
  const state = getState(sessionId);

  state.errors++;
}

export function getSessionMetrics(
  sessionId: string
): SessionMetricsSnapshot {
  const state = getState(sessionId);

  return {
    sessionId,
    ...state
  };
}

export function removeSessionMetrics(
  sessionId: string
): void {
  metrics.delete(sessionId);
}

export function clearAllSessionMetrics(): void {
  metrics.clear();
}

function getState(sessionId: string): SessionMetricsState {
  const state = metrics.get(sessionId);

  if (!state) {
    throw new Error("SESSION_METRICS_NOT_INITIALIZED");
  }

  return state;
}
