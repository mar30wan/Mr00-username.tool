import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";

import { env } from "./config/env.js";
import { registerSessionRoutes } from "./routes/sessions.js";
import { registerResultRoutes } from "./routes/results.js";

export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          "req.body.webhookUrl",
          "res.headers.set-cookie"
        ],
        censor: "[REDACTED]"
      }
    },
    bodyLimit: 16 * 1024,
    requestTimeout: env.REQUEST_TIMEOUT_MS,
    disableRequestLogging: false
  });

  await app.register(cors, {
    origin: env.WEB_ORIGIN,
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    maxAge: 600
  });

  app.get("/health", async (_request, reply) => {
    return reply.code(200).send({
      success: true,
      service: "mr00-username-worker",
      status: "online",
      checker: "not_connected",
      timestamp: new Date().toISOString()
    });
  });

  await registerSessionRoutes(app);
  await registerResultRoutes(app);

  app.setNotFoundHandler(async (_request, reply) => {
    return reply.code(404).send({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "The requested endpoint does not exist."
      }
    });
  });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(
      {
        errorName: error.name,
        errorCode: error.code
      },
      "Worker request failed"
    );

    const statusCode =
      error.statusCode && error.statusCode >= 400
        ? error.statusCode
        : 500;

    return reply.code(statusCode).send({
      success: false,
      error: {
        code:
          statusCode === 500
            ? "INTERNAL_SERVER_ERROR"
            : "REQUEST_ERROR",
        message:
          statusCode === 500
            ? "An unexpected server error occurred."
            : error.message
      }
    });
  });

  return app;
}
