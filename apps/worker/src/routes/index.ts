import type { FastifyPluginAsync } from "fastify";

import sessionsRoutes from "./sessions.js";
import resultsRoutes from "./results.js";
import sessionStatusRoutes from "./session-status.js";

const routes: FastifyPluginAsync = async (app) => {
  await app.register(sessionsRoutes);
  await app.register(resultsRoutes);
  await app.register(sessionStatusRoutes);
};

export default routes;
