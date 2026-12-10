import type { UsernameType } from "./index.js";

export const DISCORD_USERNAME_RULES = {
  minLength: 2,
  maxLength: 32,
  allowedCharacters: /^[a-z0-9_.]+$/,
  separatorCharacters: ["_", "."] as const,
  lowercaseOnly: true
} as const;

export interface UsernameValidation {
  valid: boolean;
  username: string;
  type: UsernameType;
  errors: string[];
}

const ALPHANUMERIC_REGEX = /^[a-z0-9]+$/;

function countCharacterOccurrences(value: string): Map<string, number> {
  const counts = new Map<string, number>();

  for (const character of value) {
    counts.set(character, (counts.get(character) ?? 0) + 1);
  }

  return counts;
}

function validateDiscordFormat(username: string): string[] {
  const errors: string[] = [];

  if (username.length < DISCORD_USERNAME_RULES.minLength) {
    errors.push("Username is shorter than Discord's minimum length.");
  }

  if (username.length > DISCORD_USERNAME_RULES.maxLength) {
    errors.push("Username exceeds Discord's maximum length.");
  }

  if (!DISCORD_USERNAME_RULES.allowedCharacters.test(username)) {
    errors.push("Username contains unsupported characters.");
  }

  if (username !== username.toLowerCase()) {
    errors.push("Discord usernames must be lowercase.");
  }

  if (username.startsWith(".") || username.endsWith(".")) {
    errors.push("Username cannot start or end with a period.");
  }

  if (username.includes("..")) {
    errors.push("Username cannot contain consecutive periods.");
  }

  return errors;
}

function validateBinary(username: string): string[] {
  if (
    username.length !== 2 ||
    !ALPHANUMERIC_REGEX.test(username)
  ) {
    return ["Binary username must contain exactly two letters or numbers."];
  }

  return [];
}

function validateSemiBinary(username: string): string[] {
  const errors: string[] = [];
  const separatorCount = [...username].filter(
    character => character === "_" || character === "."
  ).length;

  const alphanumeric = username.replace(/[_.]/g, "");

  if (alphanumeric.length !== 2 || !ALPHANUMERIC_REGEX.test(alphanumeric)) {
    errors.push("Semi-binary username must contain exactly two letters or numbers.");
  }

  if (separatorCount !== 1) {
    errors.push("Semi-binary username must contain exactly one separator.");
  }

  return errors;
}

function validateTriple(username: string): string[] {
  if (
    username.length !== 3 ||
    !ALPHANUMERIC_REGEX.test(username)
  ) {
    return ["Triple username must contain exactly three letters or numbers."];
  }

  return [];
}

function validateSemiTriple(username: string): string[] {
  const errors: string[] = [];
  const separatorCount = [...username].filter(
    character => character === "_" || character === "."
  ).length;

  const alphanumeric = username.replace(/[_.]/g, "");

  if (alphanumeric.length !== 3 || !ALPHANUMERIC_REGEX.test(alphanumeric)) {
    errors.push("Semi-triple username must contain exactly three letters or numbers.");
  }

  if (separatorCount !== 1) {
    errors.push("Semi-triple username must contain exactly one separator.");
  }

  return errors;
}

function validateQuadruple(username: string): string[] {
  if (
    username.length !== 4 ||
    !ALPHANUMERIC_REGEX.test(username)
  ) {
    return ["Quadruple username must contain exactly four letters or numbers."];
  }

  return [];
}

function validateRepeatedQuadruple(username: string): string[] {
  const errors: string[] = [];

  if (
    username.length !== 4 ||
    !ALPHANUMERIC_REGEX.test(username)
  ) {
    return ["Repeated quadruple must contain exactly four letters or numbers."];
  }

  const occurrences = countCharacterOccurrences(username);

  const hasRepeatedCharacter = [...occurrences.values()].some(
    count => count >= 2
  );

  if (!hasRepeatedCharacter) {
    errors.push("Repeated quadruple must contain at least one repeated character.");
  }

  return errors;
}

export function validateUsername(
  username: string,
  type: UsernameType
): UsernameValidation {
  const normalized = username.trim().toLowerCase();

  const errors = validateDiscordFormat(normalized);

  if (errors.length === 0) {
    switch (type) {
      case "binary":
        errors.push(...validateBinary(normalized));
        break;

      case "semi_binary":
        errors.push(...validateSemiBinary(normalized));
        break;

      case "triple":
        errors.push(...validateTriple(normalized));
        break;

      case "semi_triple":
        errors.push(...validateSemiTriple(normalized));
        break;

      case "quadruple":
        errors.push(...validateQuadruple(normalized));
        break;

      case "repeated_quadruple":
        errors.push(...validateRepeatedQuadruple(normalized));
        break;

      default:
        errors.push("Unknown username type.");
    }
  }

  return {
    valid: errors.length === 0,
    username: normalized,
    type,
    errors
  };
}

export function isValidDiscordUsernameFormat(
  username: string
): boolean {
  return validateDiscordFormat(username).length === 0;
}
