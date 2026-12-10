export interface RetryPolicyOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  multiplier?: number;
}

const DEFAULTS: Required<RetryPolicyOptions> = {
  maxAttempts: 4,
  initialDelayMs: 1000,
  maxDelayMs: 30_000,
  multiplier: 2
};

export class RetryPolicy {
  private readonly options: Required<RetryPolicyOptions>;

  constructor(options: RetryPolicyOptions = {}) {
    this.options = {
      ...DEFAULTS,
      ...options
    };

    if (
      !Number.isInteger(this.options.maxAttempts) ||
      this.options.maxAttempts < 1 ||
      this.options.maxAttempts > 10 ||
      this.options.initialDelayMs < 100 ||
      this.options.maxDelayMs < this.options.initialDelayMs ||
      this.options.multiplier < 1
    ) {
      throw new Error("INVALID_RETRY_POLICY");
    }
  }

  getDelay(attempt: number): number {
    if (!Number.isInteger(attempt) || attempt < 1) {
      throw new Error("INVALID_RETRY_ATTEMPT");
    }

    const delay =
      this.options.initialDelayMs *
      Math.pow(this.options.multiplier, attempt - 1);

    return Math.min(
      delay,
      this.options.maxDelayMs
    );
  }

  shouldRetry(
    attempt: number,
    error: unknown
  ): boolean {
    if (attempt >= this.options.maxAttempts) {
      return false;
    }

    if (error instanceof Error) {
      const permanentErrors = [
        "INVALID_USERNAME",
        "INVALID_SESSION_ID",
        "SESSION_STOPPED",
        "INVALID_DISCORD_WEBHOOK_URL"
      ];

      if (permanentErrors.includes(error.message)) {
        return false;
      }
    }

    return true;
  }

  get maxAttempts(): number {
    return this.options.maxAttempts;
  }
}

export const defaultRetryPolicy = new RetryPolicy();
