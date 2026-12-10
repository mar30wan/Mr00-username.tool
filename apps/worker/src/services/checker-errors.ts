export type CheckerErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "INVALID_USERNAME"
  | "INVALID_RESPONSE"
  | "AUTHENTICATION_FAILED"
  | "PERMISSION_DENIED"
  | "CHECKER_NOT_CONNECTED"
  | "UNKNOWN_ERROR";

export type CheckerErrorCategory =
  | "RETRYABLE"
  | "PERMANENT"
  | "UNAVAILABLE";

export interface CheckerErrorDetails {
  code: CheckerErrorCode;
  category: CheckerErrorCategory;
  message: string;
  retryAfterMs?: number;
}

const ERROR_DEFINITIONS: Record<
  CheckerErrorCode,
  Omit<CheckerErrorDetails, "retryAfterMs">
> = {
  NETWORK_ERROR: {
    code: "NETWORK_ERROR",
    category: "RETRYABLE",
    message: "A network error occurred."
  },
  TIMEOUT: {
    code: "TIMEOUT",
    category: "RETRYABLE",
    message: "The checker request timed out."
  },
  RATE_LIMITED: {
    code: "RATE_LIMITED",
    category: "RETRYABLE",
    message: "The service requested a cooldown."
  },
  SERVICE_UNAVAILABLE: {
    code: "SERVICE_UNAVAILABLE",
    category: "RETRYABLE",
    message: "The checking service is temporarily unavailable."
  },
  INVALID_USERNAME: {
    code: "INVALID_USERNAME",
    category: "PERMANENT",
    message: "The username does not match the expected format."
  },
  INVALID_RESPONSE: {
    code: "INVALID_RESPONSE",
    category: "UNAVAILABLE",
    message: "The checking service returned an invalid response."
  },
  AUTHENTICATION_FAILED: {
    code: "AUTHENTICATION_FAILED",
    category: "PERMANENT",
    message: "Worker authentication failed."
  },
  PERMISSION_DENIED: {
    code: "PERMISSION_DENIED",
    category: "PERMANENT",
    message: "The operation is not permitted."
  },
  CHECKER_NOT_CONNECTED: {
    code: "CHECKER_NOT_CONNECTED",
    category: "UNAVAILABLE",
    message: "No verified Discord checker is connected."
  },
  UNKNOWN_ERROR: {
    code: "UNKNOWN_ERROR",
    category: "UNAVAILABLE",
    message: "An unexpected checking error occurred."
  }
};

export class CheckerError extends Error {
  readonly code: CheckerErrorCode;
  readonly category: CheckerErrorCategory;
  readonly retryAfterMs?: number;

  constructor(
    code: CheckerErrorCode,
    retryAfterMs?: number
  ) {
    const definition = ERROR_DEFINITIONS[code];

    super(definition.message);

    this.name = "CheckerError";
    this.code = code;
    this.category = definition.category;

    if (
      retryAfterMs !== undefined &&
      Number.isFinite(retryAfterMs) &&
      retryAfterMs >= 0
    ) {
      this.retryAfterMs = Math.min(
        retryAfterMs,
        15 * 60 * 1000
      );
    }
  }

  toSafeDetails(): CheckerErrorDetails {
    return {
      code: this.code,
      category: this.category,
      message: this.message,
      ...(this.retryAfterMs !== undefined
        ? { retryAfterMs: this.retryAfterMs }
        : {})
    };
  }
}

export function normalizeCheckerError(
  error: unknown
): CheckerError {
  if (error instanceof CheckerError) {
    return error;
  }

  if (
    error instanceof Error &&
    error.name === "AbortError"
  ) {
    return new CheckerError("TIMEOUT");
  }

  return new CheckerError("UNKNOWN_ERROR");
}

export function isRetryableCheckerError(
  error: unknown
): boolean {
  return normalizeCheckerError(error).category === "RETRYABLE";
}
