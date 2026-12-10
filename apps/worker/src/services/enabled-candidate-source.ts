import {
  generateCandidate,
  type GeneratedCandidate,
  type UsernameType
} from "@mr00-username/shared";

const MAX_ATTEMPTS = 500;

export class EnabledCandidateSource {
  private readonly enabledTypes: Set<UsernameType>;
  private readonly seen = new Set<string>();

  constructor(
    enabledTypes: readonly UsernameType[],
    private readonly maxRemembered = 20_000
  ) {
    if (enabledTypes.length === 0) {
      throw new Error("NO_USERNAME_TYPES_ENABLED");
    }

    if (
      !Number.isInteger(maxRemembered) ||
      maxRemembered < 1
    ) {
      throw new Error("INVALID_MEMORY_LIMIT");
    }

    this.enabledTypes = new Set(enabledTypes);
  }

  next(): GeneratedCandidate {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const candidate = generateCandidate();

      if (!this.enabledTypes.has(candidate.type)) {
        continue;
      }

      const key = candidate.username.toLowerCase();

      if (this.seen.has(key)) {
        continue;
      }

      this.remember(key);

      return candidate;
    }

    throw new Error("UNIQUE_CANDIDATE_GENERATION_EXHAUSTED");
  }

  clear(): void {
    this.seen.clear();
  }

  get rememberedCount(): number {
    return this.seen.size;
  }

  private remember(username: string): void {
    if (this.seen.size >= this.maxRemembered) {
      const oldest = this.seen.values().next().value;

      if (oldest !== undefined) {
        this.seen.delete(oldest);
      }
    }

    this.seen.add(username);
  }
}
