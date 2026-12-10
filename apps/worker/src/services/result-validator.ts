import {
  isValidUsernameForType,
  type UsernameType
} from "@mr00-username/shared";

import type {
  CheckerResult,
  CheckerStatus
} from "./checker-provider.js";

export interface CandidateToValidate {
  username: string;
  type: UsernameType;
}

export interface ValidatedCheckerResult {
  username: string;
  type: UsernameType;
  status: Exclude<CheckerStatus, "UNKNOWN">;
  checkedAt: string;
}

export function validateCheckerResult(
  candidate: CandidateToValidate,
  result: CheckerResult
): ValidatedCheckerResult | null {
  if (result.username !== candidate.username) {
    return null;
  }

  if (
    !isValidUsernameForType(
      candidate.username,
      candidate.type
    )
  ) {
    return null;
  }

  if (
    result.status !== "AVAILABLE" &&
    result.status !== "TAKEN"
  ) {
    return null;
  }

  const checkedAt = new Date(result.checkedAt);

  if (Number.isNaN(checkedAt.getTime())) {
    return null;
  }

  const now = Date.now();

  if (
    checkedAt.getTime() > now + 30_000 ||
    checkedAt.getTime() < now - 5 * 60_000
  ) {
    return null;
  }

  return {
    username: candidate.username,
    type: candidate.type,
    status: result.status,
    checkedAt: checkedAt.toISOString()
  };
}
