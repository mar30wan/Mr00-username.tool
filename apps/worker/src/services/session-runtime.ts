import {
  runSession,
  type SessionRunnerOptions
} from "./session-runner.js";

interface RuntimeEntry {
  controller: AbortController;
  startedAt: string;
  task: Promise<void>;
}

const activeRuntimes = new Map<string, RuntimeEntry>();

export type StartRuntimeOptions = Omit<
  SessionRunnerOptions,
  "sessionId" | "signal"
>;

export function startSessionRuntime(
  sessionId: string,
  options: StartRuntimeOptions
): void {
  if (!sessionId.trim()) {
    throw new Error("INVALID_SESSION_ID");
  }

  if (activeRuntimes.has(sessionId)) {
    throw new Error("SESSION_RUNTIME_ALREADY_RUNNING");
  }

  const controller = new AbortController();

  const entry: RuntimeEntry = {
    controller,
    startedAt: new Date().toISOString(),
    task: Promise.resolve()
  };

  activeRuntimes.set(sessionId, entry);

  entry.task = runSession({
    ...options,
    sessionId,
    signal: controller.signal
  })
    .catch((error: unknown) => {
      if (!controller.signal.aborted) {
        options.onError?.(error);
      }
    })
    .finally(() => {
      const current = activeRuntimes.get(sessionId);

      if (current === entry) {
        activeRuntimes.delete(sessionId);
      }
    });
}

export async function stopSessionRuntime(
  sessionId: string
): Promise<boolean> {
  const runtime = activeRuntimes.get(sessionId);

  if (!runtime) {
    return false;
  }

  runtime.controller.abort();

  await runtime.task;

  return true;
}

export function isSessionRuntimeActive(
  sessionId: string
): boolean {
  return activeRuntimes.has(sessionId);
}

export function getRuntimeInformation(sessionId: string) {
  const runtime = activeRuntimes.get(sessionId);

  if (!runtime) {
    return null;
  }

  return {
    sessionId,
    startedAt: runtime.startedAt,
    active: !runtime.controller.signal.aborted
  };
}

export async function stopAllSessionRuntimes(): Promise<void> {
  const sessionIds = [...activeRuntimes.keys()];

  await Promise.all(
    sessionIds.map((sessionId) =>
      stopSessionRuntime(sessionId)
    )
  );
}
