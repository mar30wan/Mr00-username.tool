import type { FastifyInstance } from "fastify";
import { requireWorkerAuth } from "../plugins/auth.js";
import { getSession } from "../services/session-store.js";
import {
  getResultStatistics,
  getSessionResults
} from "../services/result-store.js";

interface ResultsQuery {
  limit?: string;
}

export async function registerResultRoutes(
  app: FastifyInstance
): Promise<void> {
  app.get<{
    Params: { sessionId: string };
    Querystring: ResultsQuery;
  }>(
    "/sessions/:sessionId/results",
    {
      preHandler: requireWorkerAuth
    },
    async (request, reply) => {
      const session = getSession(request.params.sessionId);

      if (!session) {
        return reply.code(404).send({
          success: false,
          error: {
            code: "SESSION_NOT_FOUND",
            message: "The requested session was not found."
          }
        });
      }

      const rawLimit = request.query.limit ?? "100";
      const parsedLimit = Number(rawLimit);

      if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 500
      ) {
        return reply.code(400).send({
          success: false,
          error: {
            code: "INVALID_LIMIT",
            message: "Limit must be an integer between 1 and 500."
          }
        });
      }

      const results = getSessionResults(
        request.params.sessionId,
        parsedLimit
      );

      return reply.code(200).send({
        success: true,
        data: {
          results,
          totalReturned: results.length,
          statistics: getResultStatistics(
            request.params.sessionId
          )
        }
      });
    }
  );
}
