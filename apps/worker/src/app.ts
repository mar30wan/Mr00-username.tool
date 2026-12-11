import Fastify from "fastify";
import cors from "@fastify/cors";

import { env } from "./config/env.js";
import routes from "./routes/index.js";

export async function createApp() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.body.webhookUrl",
      ],
    },
    bodyLimit: 16 * 1024,
    requestTimeout: env.REQUEST_TIMEOUT_MS,
    disableRequestLogging: false,
  });

  await app.register(cors, {
    origin: env.WEB_ORIGIN.split(",").map((value) => value.trim()),
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    maxAge: 600,
  });

  app.get("/health", async () => ({
    status: "ok",
    service: "mr00-username-worker",
    checker: "not_connected",
    timestamp: new Date().toISOString(),
  }));

  await app.register(routes);

  app.setNotFoundHandler(async (_request, reply) => {
    return reply.code(404).send({
      error: "NOT_FOUND",
      message: "The requested endpoint does not exist.",
    });
  });

  app.setErrorHandler(async (error, request, reply) => {
    request.log.error(
      {
        errorName: error.name,
        errorCode: error.code,
      },
      "Request failed",
    );

    if (reply.sent) {
      return;
    }

    return reply.code(500).send({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred.",
    });
  });

  return app;
}
