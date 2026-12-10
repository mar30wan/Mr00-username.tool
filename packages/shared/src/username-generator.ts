import type { UsernameType } from "./index.js";
import { validateUsername } from "./username-rules.js";

const CHARACTERS = "abcdefghijklmnopqrstuvwxyz0123456789";
const SEPARATORS = ["_", "."] as const;

const GENERATION_ATTEMPTS = 100;

function secureRandomInt(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0) {
    throw new RangeError("Maximum must be a positive safe integer.");
  }

  const cryptoProvider = globalThis.crypto;

  if (!cryptoProvider?.getRandomValues) {
    throw new Error("Secure random number generation is unavailable.");
  }

  const range = 0x100000000;
  const limit = range - (range % max);
  const values = new Uint32Array(1);

  let value: number;

  do {
    cryptoProvider.getRandomValues(values);
    value = values[0]!;
  } while (value >= limit);

  return value % max;
}

function randomCharacter(): string {
  return CHARACTERS[secureRandomInt(CHARACTERS.length)]!;
}

function randomSeparator(): string {
  return SEPARATORS[secureRandomInt(SEPARATORS.length)]!;
}

function randomAlphanumeric(length: number): string {
  let result = "";

  for (let i = 0; i < length; i++) {
    result += randomCharacter();
  }

  return result;
}

function generateBinary(): string {
  return randomAlphanumeric(2);
}

function generateSemiBinary(): string {
  const characters = randomAlphanumeric(2);
  const separator = randomSeparator();

  return characters[0]! + separator + characters[1]!;
}

function generateTriple(): string {
  return randomAlphanumeric(3);
}

function generateSemiTriple(): string {
  const characters = randomAlphanumeric(3);
  const separator = randomSeparator();
  const position = secureRandomInt(2) + 1;

  return (
    characters.slice(0, position) +
    separator +
    characters.slice(position)
  );
}

function generateQuadruple(): string {
  return randomAlphanumeric(4);
}

function generateRepeatedQuadruple(): string {
  const repeatedCharacter = randomCharacter();

  const characters = [
    repeatedCharacter,
    repeatedCharacter,
    randomCharacter(),
    randomCharacter()
  ];

  for (let i = characters.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);

    [characters[i], characters[j]] = [
      characters[j]!,
      characters[i]!
    ];
  }

  return characters.join("");
}

const GENERATORS: Record<UsernameType, () => string> = {
  binary: generateBinary,
  semi_binary: generateSemiBinary,
  triple: generateTriple,
  semi_triple: generateSemiTriple,
  quadruple: generateQuadruple,
  repeated_quadruple: generateRepeatedQuadruple
};

export function generateUsername(type: UsernameType): string {
  const generator = GENERATORS[type];

  if (!generator) {
    throw new Error(`Unsupported username type: ${type}`);
  }

  for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt++) {
    const username = generator();

    if (validateUsername(username, type).valid) {
      return username;
    }
  }

  throw new Error(`Unable to generate username: ${type}`);
}

export function generateRandomUsername(): {
  username: string;
  type: UsernameType;
} {
  const types: UsernameType[] = [
    "binary",
    "semi_binary",
    "triple",
    "semi_triple",
    "quadruple",
    "repeated_quadruple"
  ];

  const type = types[secureRandomInt(types.length)]!;

  return {
    username: generateUsername(type),
    type
  };
}

export function generateUsernameBatch(
  count: number
): Array<{ username: string; type: UsernameType }> {
  if (!Number.isSafeInteger(count) || count < 1 || count > 1000) {
    throw new RangeError("Count must be between 1 and 1000.");
  }

  return Array.from(
    { length: count },
    () => generateRandomUsername()
  );
}
