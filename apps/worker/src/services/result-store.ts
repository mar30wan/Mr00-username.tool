import type { USERNAME_TYPES } from "@mr00-username/shared";

export type ConfirmedStatus = "AVAILABLE" | "TAKEN";

export interface ConfirmedResult {
  id: string;
  sessionId: string;
  username: string;
  type: (typeof USERNAME_TYPES)[number];
  status: ConfirmedStatus;
  checkedAt: string;
}

export interface ResultStatistics {
  totalChecked: number;
  available: number;
  taken: number;
}

const MAX_RESULTS_PER_SESSION = 5000;

const results = new Map<string, ConfirmedResult[]>();

export function addConfirmedResult(
  result: Omit<ConfirmedResult, "id" | "checkedAt">
): ConfirmedResult {
  if (
    result.status !== "AVAILABLE" &&
    result.status !== "TAKEN"
  ) {
    throw new Error("UNCONFIRMED_RESULT_NOT_ALLOWED");
  }

  if (
    !result.sessionId.trim() ||
    !result.username.trim()
  ) {
    throw new Error("INVALID_RESULT_DATA");
  }

  const sessionResults = results.get(result.sessionId) ?? [];

  const duplicate = sessionResults.some(
    (item) => item.username === result.username
  );

  if (duplicate) {
    throw new Error("DUPLICATE_RESULT");
  }

  const confirmedResult: ConfirmedResult = {
    ...result,
    id: crypto.randomUUID(),
    checkedAt: new Date().toISOString()
  };

  sessionResults.push(confirmedResult);

  if (sessionResults.length > MAX_RESULTS_PER_SESSION) {
    sessionResults.shift();
  }

  results.set(result.sessionId, sessionResults);

  return confirmedResult;
}

export function getSessionResults(
  sessionId: string,
  limit = 100
): ConfirmedResult[] {
  const safeLimit = Math.min(
    Math.max(Math.floor(limit), 1),
    500
  );

  const sessionResults = results.get(sessionId) ?? [];

  return sessionResults
    .slice(-safeLimit)
    .reverse();
}

export function getResultStatistics(
  sessionId: string
): ResultStatistics {
  const sessionResults = results.get(sessionId) ?? [];

  let available = 0;
  let taken = 0;

  for (const result of sessionResults) {
    if (result.status === "AVAILABLE") {
      available += 1;
    } else if (result.status === "TAKEN") {
      taken += 1;
    }
  }

  return {
    totalChecked: sessionResults.length,
    available,
    taken
  };
}

export function clearSessionResults(
  sessionId: string
): boolean {
  return results.delete(sessionId);
}
