import {
  USERNAME_TYPES,
  type UsernameType
} from "./index.js";

import { generateUsername } from "./username-generator.js";
import { isValidUsernameForType } from "./username-rules.js";

export interface GeneratedCandidate {
  username: string;
  type: UsernameType;
  generatedAt: string;
}

const MAX_GENERATION_ATTEMPTS = 100;

export function generateCandidate(): GeneratedCandidate {
  for (
    let attempt = 0;
    attempt < MAX_GENERATION_ATTEMPTS;
    attempt++
  ) {
    const type = pickRandomType();
    const username = generateUsername(type);

    if (!isValidUsernameForType(username, type)) {
      continue;
    }

    return {
      username,
      type,
      generatedAt: new Date().toISOString()
    };
  }

  throw new Error("CANDIDATE_GENERATION_FAILED");
}

export function generateCandidates(
  count: number
): GeneratedCandidate[] {
  if (!Number.isInteger(count) || count < 1 || count > 1000) {
    throw new Error("INVALID_CANDIDATE_COUNT");
  }

  return Array.from(
    { length: count },
    () => generateCandidate()
  );
}

function pickRandomType(): UsernameType {
  const index = secureRandomInt(USERNAME_TYPES.length);

  return USERNAME_TYPES[index]!;
}

function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 256) {
    throw new Error("INVALID_RANDOM_RANGE");
  }

  const cryptoApi = globalThis.crypto;

  if (!cryptoApi?.getRandomValues) {
    throw new Error("SECURE_RANDOM_NOT_AVAILABLE");
  }

  const range = 256;
  const limit = range - (range % max);

  const bytes = new Uint8Array(1);

  do {
    cryptoApi.getRandomValues(bytes);
  } while (bytes[0]! >= limit);

  return bytes[0]! % max;
}
