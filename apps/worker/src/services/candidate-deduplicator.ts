const DEFAULT_MAX_ENTRIES = 20_000;
const DEFAULT_TTL_MS = 30 * 60 * 1000;

interface CandidateEntry {
  expiresAt: number;
}

export class CandidateDeduplicator {
  private readonly entries = new Map<string, CandidateEntry>();

  constructor(
    private readonly maxEntries = DEFAULT_MAX_ENTRIES,
    private readonly ttlMs = DEFAULT_TTL_MS
  ) {
    if (
      !Number.isInteger(maxEntries) ||
      maxEntries < 1 ||
      !Number.isFinite(ttlMs) ||
      ttlMs < 1000
    ) {
      throw new Error("INVALID_DEDUPLICATOR_CONFIG");
    }
  }

  has(username: string): boolean {
    const key = this.normalize(username);
    const entry = this.entries.get(key);

    if (!entry) {
      return false;
    }

    if (entry.expiresAt <= Date.now()) {
      this.entries.delete(key);
      return false;
    }

    return true;
  }

  add(username: string): boolean {
    const key = this.normalize(username);

    if (!key) {
      throw new Error("INVALID_USERNAME");
    }

    this.cleanupExpired();

    if (this.has(key)) {
      return false;
    }

    if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;

      if (oldestKey !== undefined) {
        this.entries.delete(oldestKey);
      }
    }

    this.entries.set(key, {
      expiresAt: Date.now() + this.ttlMs
    });

    return true;
  }

  delete(username: string): void {
    this.entries.delete(this.normalize(username));
  }

  clear(): void {
    this.entries.clear();
  }

  get size(): number {
    this.cleanupExpired();
    return this.entries.size;
  }

  private cleanupExpired(): void {
    const now = Date.now();

    for (const [key, entry] of this.entries) {
      if (entry.expiresAt <= now) {
        this.entries.delete(key);
      }
    }
  }

  private normalize(username: string): string {
    return username.trim().toLowerCase();
  }
}
