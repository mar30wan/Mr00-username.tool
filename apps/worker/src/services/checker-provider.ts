export type CheckerStatus =
  | "AVAILABLE"
  | "TAKEN"
  | "UNKNOWN";

export interface CheckerResult {
  username: string;
  status: CheckerStatus;
  checkedAt: string;
  reason?: string;
}

export interface UsernameChecker {
  readonly platform: "discord";

  check(username: string): Promise<CheckerResult>;
}

export class CheckerUnavailableError extends Error {
  constructor(message = "Discord checker is not configured.") {
    super(message);
    this.name = "CheckerUnavailableError";
  }
}

/**
 * Fail-closed provider.
 *
 * This provider deliberately does not guess username availability.
 * Replace it only when a supported and reliable checking method
 * has been implemented and tested.
 */
export class UnavailableDiscordChecker implements UsernameChecker {
  readonly platform = "discord" as const;

  async check(username: string): Promise<CheckerResult> {
    return {
      username,
      status: "UNKNOWN",
      checkedAt: new Date().toISOString(),
      reason: "DISCORD_CHECKER_NOT_CONNECTED"
    };
  }
}

export function isConfirmedResult(
  result: CheckerResult
): result is CheckerResult & {
  status: "AVAILABLE" | "TAKEN";
} {
  return (
    result.status === "AVAILABLE" ||
    result.status === "TAKEN"
  );
}
