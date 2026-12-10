import {
  generateCandidate,
  type GeneratedCandidate
} from "@mr00-username/shared";

import { CandidateDeduplicator } from "./candidate-deduplicator.js";

const MAX_ATTEMPTS = 100;

export class SessionCandidateSource {
  private readonly deduplicator: CandidateDeduplicator;

  constructor(
    maxEntries = 20_000,
    ttlMs = 30 * 60 * 1000
  ) {
    this.deduplicator = new CandidateDeduplicator(
      maxEntries,
      ttlMs
    );
  }

  next(): GeneratedCandidate {
    for (
      let attempt = 0;
      attempt < MAX_ATTEMPTS;
      attempt++
    ) {
      const candidate = generateCandidate();

      if (this.deduplicator.add(candidate.username)) {
        return candidate;
      }
    }

    throw new Error("UNIQUE_CANDIDATE_GENERATION_EXHAUSTED");
  }

  hasSeen(username: string): boolean {
    return this.deduplicator.has(username);
  }

  get rememberedCount(): number {
    return this.deduplicator.size;
  }

  clear(): void {
    this.deduplicator.clear();
  }
}
