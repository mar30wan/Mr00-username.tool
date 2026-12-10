import { randomUUID } from "node:crypto";
import type { StartSessionInput } from "../schemas/session.js";
import { env } from "../config/env.js";

export type SessionStatus =
  | "RUNNING"
  | "STOPPED"
  | "FAILED";

export interface WorkerSession {
  id: string;
  status: SessionStatus;
  enabledTypes: StartSessionInput["enabledTypes"];
  randomMixed: true;
  continuous: true;
  webhookEnabled: boolean;
  webhookUrl?: string;
  createdAt: string;
  stoppedAt?: string;
}

const sessions = new Map<string, WorkerSession>();

function countActiveSessions(): number {
  let count = 0;

  for (const session of sessions.values()) {
    if (session.status === "RUNNING") {
      count += 1;
    }
  }

  return count;
}

export function createSession(
  input: StartSessionInput
): WorkerSession {
  if (countActiveSessions() >= env.MAX_ACTIVE_SESSIONS) {
    throw new Error("MAX_ACTIVE_SESSIONS_REACHED");
  }

  const session: WorkerSession = {
    id: randomUUID(),
    status: "RUNNING",
    enabledTypes: [...input.enabledTypes],
    randomMixed: true,
    continuous: true,
    webhookEnabled: input.webhookEnabled,
    ...(input.webhookEnabled && input.webhookUrl
      ? { webhookUrl: input.webhookUrl }
      : {}),
    createdAt: new Date().toISOString()
  };

  sessions.set(session.id, session);

  return session;
}

export function getSession(
  sessionId: string
): WorkerSession | undefined {
  return sessions.get(sessionId);
}

export function getActiveSessions(): WorkerSession[] {
  return [...sessions.values()].filter(
    (session) => session.status === "RUNNING"
  );
}

export function stopSession(
  sessionId: string
): WorkerSession | undefined {
  const session = sessions.get(sessionId);

  if (!session || session.status !== "RUNNING") {
    return undefined;
  }

  session.status = "STOPPED";
  session.stoppedAt = new Date().toISOString();

  return session;
}

export function failSession(
  sessionId: string
): WorkerSession | undefined {
  const session = sessions.get(sessionId);

  if (!session || session.status !== "RUNNING") {
    return undefined;
  }

  session.status = "FAILED";
  session.stoppedAt = new Date().toISOString();

  return session;
}

export function removeSession(
  sessionId: string
): boolean {
  const session = sessions.get(sessionId);

  if (!session || session.status === "RUNNING") {
    return false;
  }

  return sessions.delete(sessionId);
}

export function clearAllSessions(): void {
  sessions.clear();
}
