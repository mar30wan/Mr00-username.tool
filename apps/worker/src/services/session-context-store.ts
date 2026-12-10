import {
  SessionContext,
  type SessionContextOptions
} from "./session-context.js";

const contexts = new Map<string, SessionContext>();

export function createSessionContext(
  options: SessionContextOptions
): SessionContext {
  if (contexts.has(options.sessionId)) {
    throw new Error("SESSION_CONTEXT_ALREADY_EXISTS");
  }

  const context = new SessionContext(options);

  contexts.set(options.sessionId, context);

  return context;
}

export function getSessionContext(
  sessionId: string
): SessionContext | undefined {
  return contexts.get(sessionId);
}

export function hasSessionContext(
  sessionId: string
): boolean {
  return contexts.has(sessionId);
}

export function disposeSessionContext(
  sessionId: string
): boolean {
  const context = contexts.get(sessionId);

  if (!context) {
    return false;
  }

  context.dispose();
  contexts.delete(sessionId);

  return true;
}

export function disposeAllSessionContexts(): void {
  for (const context of contexts.values()) {
    context.dispose();
  }

  contexts.clear();
}

export function getSessionContextCount(): number {
  return contexts.size;
}
