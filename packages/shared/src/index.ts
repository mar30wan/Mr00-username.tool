export const USERNAME_TYPES = [
  "binary",
  "semi_binary",
  "triple",
  "semi_triple",
  "quadruple",
  "repeated_quadruple"
] as const;

export type UsernameType = (typeof USERNAME_TYPES)[number];

export const USERNAME_TYPE_LABELS: Record<UsernameType, string> = {
  binary: "ثنائي",
  semi_binary: "شبه ثنائي",
  triple: "ثلاثي",
  semi_triple: "شبه ثلاثي",
  quadruple: "رباعي",
  repeated_quadruple: "رباعي مكرر"
};

export type CheckStatus = "AVAILABLE" | "TAKEN" | "UNKNOWN";
export type CheckSource = "discord" | "none";

export interface UsernameCandidate {
  username: string;
  type: UsernameType;
  createdAt: number;
}

export interface UsernameCheckResult {
  username: string;
  type: UsernameType;
  status: CheckStatus;
  source: CheckSource;
  checkedAt: number;
  attempts: number;
  reason?: string;
}

export type SessionStatus =
  | "IDLE"
  | "RUNNING"
  | "STOPPING"
  | "STOPPED"
  | "ERROR";

export interface CheckerSession {
  sessionId: string;
  status: SessionStatus;
  startedAt: number;
  stoppedAt?: number;
  checkedCount: number;
  availableCount: number;
  takenCount: number;
  errorCount: number;
}

export interface CheckerSettings {
  platform: "discord";
  enabledTypes: UsernameType[];
  randomMixed: true;
  continuous: true;
  webhookEnabled: boolean;
  webhookUrl?: string;
}

export interface StartSessionRequest {
  settings: CheckerSettings;
}

export interface StopSessionRequest {
  sessionId: string;
}

export interface CheckerStats {
  checked: number;
  available: number;
  taken: number;
  errors: number;
  uptimeSeconds: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export const DEFAULT_CHECKER_SETTINGS: CheckerSettings = {
  platform: "discord",
  enabledTypes: [...USERNAME_TYPES],
  randomMixed: true,
  continuous: true,
  webhookEnabled: false
};

export const MAX_USERNAME_LENGTH = 32;
export const MIN_USERNAME_LENGTH = 2;
export const USERNAME_SEPARATOR = ["_", "."] as const;

export const CHECK_RESULT_STATUSES: CheckStatus[] = [
  "AVAILABLE",
  "TAKEN",
  "UNKNOWN"
];

export {
  generateCandidate,
  generateCandidates
} from "./candidate-generator.js";

export type {
  GeneratedCandidate
} from "./candidate-generator.js";

export {
  generateUsername,
  generateRandomUsername,
  generateUsernameBatch
} from "./username-generator.js";

export {
  validateUsername,
  isValidDiscordUsernameFormat
} from "./username-rules.js";

export type {
  UsernameValidation
} from "./username-rules.js";
