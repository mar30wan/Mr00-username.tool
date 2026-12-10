export interface QueueTask<T> {
  id: string;
  execute: () => Promise<T>;
  signal?: AbortSignal;
}

interface QueueEntry<T> extends QueueTask<T> {
  resolve: (value: T) => void;
  reject: (reason: Error) => void;
}

export class CheckerQueue {
  private readonly pending: QueueEntry<unknown>[] = [];
  private running = false;
  private stopped = false;

  constructor(
    private readonly maxPending = 500
  ) {
    if (
      !Number.isInteger(maxPending) ||
      maxPending < 1 ||
      maxPending > 10_000
    ) {
      throw new Error("INVALID_QUEUE_LIMIT");
    }
  }

  enqueue<T>(task: QueueTask<T>): Promise<T> {
    if (this.stopped) {
      return Promise.reject(new Error("QUEUE_STOPPED"));
    }

    if (task.signal?.aborted) {
      return Promise.reject(new Error("CHECK_CANCELLED"));
    }

    if (this.pending.length >= this.maxPending) {
      return Promise.reject(new Error("QUEUE_LIMIT_REACHED"));
    }

    return new Promise<T>((resolve, reject) => {
      const entry: QueueEntry<T> = {
        ...task,
        resolve,
        reject
      };

      this.pending.push(
        entry as QueueEntry<unknown>
      );

      void this.process();
    });
  }

  stop(): void {
    this.stopped = true;

    for (const entry of this.pending.splice(0)) {
      entry.reject(new Error("QUEUE_STOPPED"));
    }
  }

  resume(): void {
    this.stopped = false;
    void this.process();
  }

  get size(): number {
    return this.pending.length;
  }

  private async process(): Promise<void> {
    if (this.running || this.stopped) {
      return;
    }

    this.running = true;

    try {
      while (!this.stopped && this.pending.length > 0) {
        const entry = this.pending.shift();

        if (!entry) {
          continue;
        }

        if (entry.signal?.aborted) {
          entry.reject(new Error("CHECK_CANCELLED"));
          continue;
        }

        try {
          const result = await entry.execute();
          entry.resolve(result);
        } catch (error) {
          entry.reject(
            error instanceof Error
              ? error
              : new Error("CHECK_EXECUTION_FAILED")
          );
        }
      }
    } finally {
      this.running = false;

      if (!this.stopped && this.pending.length > 0) {
        void this.process();
      }
    }
  }
}

export const checkerQueue = new CheckerQueue(500);
