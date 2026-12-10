import { createApp } from "./app.js";
import { env } from "./config/env.js";

async function startServer(): Promise<void> {
  const app = await createApp();

  let isShuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) return;

    isShuttingDown = true;

    app.log.info({ signal }, "Worker shutdown requested");

    try {
      await app.close();
      app.log.info("Worker closed successfully");
      process.exitCode = 0;
    } catch (error) {
      app.log.error({ error }, "Worker shutdown failed");
      process.exitCode = 1;
    }
  };

  process.once("SIGINT", () => {
    void shutdown("SIGINT");
  });

  process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
  });

  try {
    await app.listen({
      host: env.HOST,
      port: env.PORT
    });

    app.log.info(
      {
        host: env.HOST,
        port: env.PORT,
        environment: env.NODE_ENV
      },
      "Mr00 Username Worker started"
    );
  } catch (error) {
    app.log.fatal({ error }, "Worker failed to start");
    await app.close().catch(() => undefined);
    process.exitCode = 1;
  }
}

void startServer();
