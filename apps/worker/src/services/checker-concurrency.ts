export class CheckerConcurrency {
  private active = 0;
  private readonly waiters: Array<() => void> = [];

  constructor(
    private readonly maxConcurrent = 1
  ) {
    if (
      !Number.isInteger(maxConcurrent) ||
      maxConcurrent < 1 ||
      maxConcurrent > 20
    ) {
      throw new Error("INVALID_CONCURRENCY_LIMIT");
    }
  }

  async acquire(signal?: AbortSignal): Promise<() => void> {
    if (signal?.aborted) {
      throw new Error("CHECK_CANCELLED");
    }

    if (this.active >= this.maxConcurrent) {
      await this.waitForSlot(signal);
    }

    if (signal?.aborted) {
      throw new Error("CHECK_CANCELLED");
    }

    this.active++;

    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;
      this.active = Math.max(0, this.active - 1);

      const next = this.waiters.shift();
      next?.();
    };
  }

  get activeCount(): number {
    return this.active;
  }

  get waitingCount(): number {
    return this.waiters.length;
  }

  private waitForSlot(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      let settled = false;

      const cleanup = () => {
        signal?.removeEventListener("abort", onAbort);
        const index = this.waiters.indexOf(onReady);

        if (index !== -1) {
          this.waiters.splice(index, 1);
        }
      };

      const onReady = () => {
        if (settled) return;

        settled = true;
        cleanup();
        resolve();
      };

      const onAbort = () => {
        if (settled) return;

        settled = true;
        cleanup();
        reject(new Error("CHECK_CANCELLED"));
      };

      this.waiters.push(onReady);
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
}

export const checkerConcurrency = new CheckerConcurrency(1);
