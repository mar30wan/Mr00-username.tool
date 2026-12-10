import type { WorkerSession } from "./session-store.js";

export interface PublicSession {
  id: string;
  status: WorkerSession["status"];
  enabledTypes: WorkerSession["enabledTypes"];
  randomMixed: true;
  continuous: true;
  webhookEnabled: boolean;
  createdAt: string;
  stoppedAt?: string;
}

export function toPublicSession(
  session: WorkerSession
): PublicSession {
  return {
    id: session.id,
    status: session.status,
    enabledTypes: [...session.enabledTypes],
    randomMixed: true,
    continuous: true,
    webhookEnabled: session.webhookEnabled,
    createdAt: session.createdAt,
    ...(session.stoppedAt
      ? { stoppedAt: session.stoppedAt }
      : {})
  };
}
