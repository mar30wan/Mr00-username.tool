import { timingSafeEqual } from "node:crypto";
import type {
  FastifyReply,
  FastifyRequest
} from "fastify";
import { env } from "../config/env.js";

function isValidSecret(providedSecret: string): boolean {
  const expected = Buffer.from(env.WORKER_API_SECRET, "utf8");
  const provided = Buffer.from(providedSecret, "utf8");

  if (expected.length !== provided.length) {
    return false;
  }

  return timingSafeEqual(expected, provided);
}

export async function requireWorkerAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const authorization = request.headers.authorization;

  if (
    typeof authorization !== "string" ||
    !authorization.startsWith("Bearer ")
  ) {
    await reply.code(401).send({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication is required."
      }
    });

    return;
  }

  const providedSecret = authorization.slice(7).trim();

  if (!providedSecret || !isValidSecret(providedSecret)) {
    await reply.code(401).send({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Invalid authentication credentials."
      }
    });
  }
}
