import type { UsernameType } from "@mr00-username/shared";
import { SessionCandidateSource } from "./session-candidate-source.js";

export interface SessionContextOptions {
  sessionId: string;
  enabledTypes: UsernameType[];
  webhookEnabled: boolean;
  webhookUrl?: string;
}

export class SessionContext {
  readonly sessionId: string;
  readonly enabledTypes: ReadonlySet<UsernameType>;
  readonly candidates: SessionCandidateSource;

  private webhookUrl?: string;
  private webhookEnabled: boolean;
  private disposed = false;

  constructor(options: SessionContextOptions) {
    if (!options.sessionId.trim()) {
      throw new Error("INVALID_SESSION_ID");
    }

    if (options.enabledTypes.length === 0) {
      throw new Error("NO_USERNAME_TYPES_ENABLED");
    }

    this.sessionId = options.sessionId;
    this.enabledTypes = new Set(options.enabledTypes);
    this.candidates = new SessionCandidateSource();

    this.webhookEnabled = options.webhookEnabled;
    this.webhookUrl = options.webhookEnabled
      ? options.webhookUrl
      : undefined;

    if (this.webhookEnabled && !this.webhookUrl) {
      throw new Error("WEBHOOK_URL_REQUIRED");
    }
  }

  getWebhookUrl(): string | undefined {
    this.ensureActive();

    if (!this.webhookEnabled) {
      return undefined;
    }

    return this.webhookUrl;
  }

  disableWebhook(): void {
    this.ensureActive();
    this.webhookEnabled = false;
    this.webhookUrl = undefined;
  }

  isWebhookEnabled(): boolean {
    return this.webhookEnabled && Boolean(this.webhookUrl);
  }

  isDisposed(): boolean {
    return this.disposed;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.candidates.clear();
    this.webhookUrl = undefined;
    this.webhookEnabled = false;
    this.disposed = true;
  }

  private ensureActive(): void {
    if (this.disposed) {
      throw new Error("SESSION_CONTEXT_DISPOSED");
    }
  }
}
