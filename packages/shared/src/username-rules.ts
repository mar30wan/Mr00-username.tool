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
    errors.push("Username is shorter than the minimum length.");
  }

  if (username.length > DISCORD_USERNAME_RULES.maxLength) {
    errors.push("Username exceeds the maximum length.");
  }

  if (!DISCORD_USERNAME_RULES.allowedCharacters.test(username)) {
    errors.push("Username contains unsupported characters.");
  }

  if (username !== username.toLowerCase()) {
    errors.push("Username must be lowercase.");
  }

  if (username.startsWith(".") || username.endsWith(".")) {
    errors.push("Username cannot start or end with a period.");
  }

  if (username.includes("..")) {
    errors.push("Username cannot contain consecutive periods.");
  }

  return errors;
}

function validatePattern(
  username: string,
  type: UsernameType
): string[] {
  const separatorCount = [...username].filter(
    character => character === "_" || character === "."
  ).length;

  const alphanumeric = username.replace(/[_.]/g, "");

  switch (type) {
    case "binary":
      return username.length === 2 && ALPHANUMERIC_REGEX.test(username)
        ? []
        : ["Must contain exactly two letters or numbers."];

    case "semi_binary":
      return alphanumeric.length === 2 &&
        separatorCount === 1 &&
        ALPHANUMERIC_REGEX.test(alphanumeric)
        ? []
        : ["Must contain two letters or numbers and one separator."];

    case "triple":
      return username.length === 3 && ALPHANUMERIC_REGEX.test(username)
        ? []
        : ["Must contain exactly three letters or numbers."];

    case "semi_triple":
      return alphanumeric.length === 3 &&
        separatorCount === 1 &&
        ALPHANUMERIC_REGEX.test(alphanumeric)
        ? []
        : ["Must contain three letters or numbers and one separator."];

    case "quadruple":
      return username.length === 4 && ALPHANUMERIC_REGEX.test(username)
        ? []
        : ["Must contain exactly four letters or numbers."];

    case "repeated_quadruple": {
      if (username.length !== 4 || !ALPHANUMERIC_REGEX.test(username)) {
        return ["Must contain exactly four letters or numbers."];
      }

      const occurrences = countCharacterOccurrences(username);
      const repeated = [...occurrences.values()].some(count => count >= 2);

      return repeated
        ? []
        : ["Must contain at least one repeated character."];
    }

    default:
      return ["Unknown username type."];
  }
}

export function validateUsername(
  username: string,
  type: UsernameType
): UsernameValidation {
  const normalized = username.trim().toLowerCase();

  const errors = validateDiscordFormat(normalized);

  if (errors.length === 0) {
    errors.push(...validatePattern(normalized, type));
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
  return (
    username === username.toLowerCase() &&
    validateDiscordFormat(username).length === 0
  );
}

export function isValidUsernameForType(
  username: string,
  type: UsernameType
): boolean {
  return validateUsername(username, type).valid;
}
