import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  HOST: z.string().default("0.0.0.0"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(4000),

  WEB_ORIGIN: z
    .string()
    .url()
    .default("http://localhost:3000"),

  WORKER_API_SECRET: z
    .string()
    .min(32, "WORKER_API_SECRET must contain at least 32 characters"),

  MAX_ACTIVE_SESSIONS: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(5),

  REQUEST_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(60000)
    .default(10000),

  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info")
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const errors = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `Invalid worker environment configuration:\n${errors}`
  );
}

export const env = Object.freeze(parsedEnv.data);

export type WorkerEnvironment = typeof env;
