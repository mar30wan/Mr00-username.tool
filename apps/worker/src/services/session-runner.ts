import type { CheckerResult, UsernameChecker } from "./checker-provider.js";
import { isConfirmedResult } from "./checker-provider.js";
import { addConfirmedResult } from "./result-store.js";

export interface GeneratedCandidate {
  username: string;
  type: string;
}

export interface SessionRunnerOptions {
  sessionId: string;
  checker: UsernameChecker;
  generate: () => GeneratedCandidate;
  signal: AbortSignal;
  intervalMs?: number;
  onError?: (error: unknown) => void;
  onChecked?: (result: CheckerResult) => void;
}

const DEFAULT_INTERVAL_MS = 1500;
const MAX_INTERVAL_MS = 60_000;

function wait(
  milliseconds: number,
  signal: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error("SESSION_STOPPED"));
      return;
    }

    const timeout = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, milliseconds);

    const onAbort = () => {
      clearTimeout(timeout);
      reject(new Error("SESSION_STOPPED"));
    };

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function runSession(
  options: SessionRunnerOptions
): Promise<void> {
  const intervalMs = Math.min(
    Math.max(
      options.intervalMs ?? DEFAULT_INTERVAL_MS,
      1000
    ),
    MAX_INTERVAL_MS
  );

  while (!options.signal.aborted) {
    try {
      const candidate = options.generate();

      const result = await options.checker.check(
        candidate.username
      );

      if (options.signal.aborted) {
        break;
      }

      options.onChecked?.(result);

      if (isConfirmedResult(result)) {
        addConfirmedResult({
          sessionId: options.sessionId,
          username: result.username,
          type: candidate.type as never,
          status: result.status
        });
      }
    } catch (error) {
      if (options.signal.aborted) {
        break;
      }

      options.onError?.(error);
    }

    try {
      await wait(intervalMs, options.signal);
    } catch {
      break;
    }
  }
}
