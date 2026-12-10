import type { FastifyPluginAsync } from "fastify";

import { requireWorkerAuth } from "../plugins/auth.js";
import { getSession } from "../services/session-store.js";
import { getSessionStatus } from "../services/session-status.js";

const sessionStatusRoutes: FastifyPluginAsync = async (app) => {
  app.get<{
    Params: {
      sessionId: string;
    };
  }>(
    "/sessions/:sessionId/status",
    {
      preHandler: requireWorkerAuth
    },
    async (request, reply) => {
      const { sessionId } = request.params;

      if (!sessionId.trim()) {
        return reply.code(400).send({
          error: "INVALID_SESSION_ID"
        });
      }

      const session = getSession(sessionId);

      if (!session) {
        return reply.code(404).send({
          error: "SESSION_NOT_FOUND"
        });
      }

      try {
        const status = getSessionStatus(sessionId);

        return reply.code(200).send({
          success: true,
          data: status
        });
      } catch {
        return reply.code(503).send({
          error: "SESSION_STATUS_UNAVAILABLE"
        });
      }
    }
  );
};

export default sessionStatusRoutes;
