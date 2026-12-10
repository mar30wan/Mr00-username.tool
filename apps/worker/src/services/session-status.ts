import { getRuntimeInformation } from "./session-runtime.js";
import { getSessionMetrics } from "./session-metrics.js";

export type SessionRuntimeStatus =
  | "RUNNING"
  | "STOPPED";

export interface SessionStatusSnapshot {
  sessionId: string;
  status: SessionRuntimeStatus;
  runtimeStartedAt: string | null;
  metrics: ReturnType<typeof getSessionMetrics>;
  capturedAt: string;
}

export function getSessionStatus(
  sessionId: string
): SessionStatusSnapshot {
  if (!sessionId.trim()) {
    throw new Error("INVALID_SESSION_ID");
  }

  const runtime = getRuntimeInformation(sessionId);
  const metrics = getSessionMetrics(sessionId);

  return {
    sessionId,
    status: runtime?.active ? "RUNNING" : "STOPPED",
    runtimeStartedAt: runtime?.startedAt ?? null,
    metrics,
    capturedAt: new Date().toISOString()
  };
}

export function isSessionRunning(
  sessionId: string
): boolean {
  return getRuntimeInformation(sessionId)?.active ?? false;
}
