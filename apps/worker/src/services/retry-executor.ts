import {
  defaultRetryPolicy,
  type RetryPolicy
} from "./retry-policy.js";

export interface RetryExecutionOptions {
  signal?: AbortSignal;
  policy?: RetryPolicy;
  onRetry?: (attempt: number, error: unknown) => void;
}

function wait(
  milliseconds: number,
  signal?: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error("OPERATION_CANCELLED"));
      return;
    }

    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, milliseconds);

    const onAbort = () => {
      clearTimeout(timer);
      cleanup();
      reject(new Error("OPERATION_CANCELLED"));
    };

    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
    };

    signal?.addEventListener("abort", onAbort, {
      once: true
    });
  });
}

export async function executeWithRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryExecutionOptions = {}
): Promise<T> {
  const policy = options.policy ?? defaultRetryPolicy;

  for (
    let attempt = 1;
    attempt <= policy.maxAttempts;
    attempt++
  ) {
    if (options.signal?.aborted) {
      throw new Error("OPERATION_CANCELLED");
    }

    try {
      return await operation(attempt);
    } catch (error) {
      if (options.signal?.aborted) {
        throw new Error("OPERATION_CANCELLED");
      }

      if (!policy.shouldRetry(attempt, error)) {
        throw error;
      }

      options.onRetry?.(attempt, error);

      await wait(
        policy.getDelay(attempt),
        options.signal
      );
    }
  }

  throw new Error("RETRY_ATTEMPTS_EXHAUSTED");
}
