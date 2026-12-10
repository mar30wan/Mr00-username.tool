import type { FastifyInstance } from "fastify";
import { requireWorkerAuth } from "../plugins/auth.js";
import { startSessionSchema } from "../schemas/session.js";
import {
  createSession,
  getActiveSessions,
  getSession,
  stopSession
} from "../services/session-store.js";
import { toPublicSession } from "../services/session-public.js";

export async function registerSessionRoutes(
  app: FastifyInstance
): Promise<void> {
  app.post(
    "/sessions",
    {
      preHandler: requireWorkerAuth
    },
    async (request, reply) => {
      const parsed = startSessionSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.code(400).send({
          success: false,
          error: {
            code: "INVALID_SESSION_SETTINGS",
            message: "The supplied session settings are invalid.",
            details: parsed.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message
            }))
          }
        });
      }

      try {
        const session = createSession(parsed.data);

        return reply.code(201).send({
          success: true,
          data: {
            session: toPublicSession(session)
          }
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "MAX_ACTIVE_SESSIONS_REACHED"
        ) {
          return reply.code(429).send({
            success: false,
            error: {
              code: "MAX_ACTIVE_SESSIONS_REACHED",
              message: "The maximum number of active sessions has been reached."
            }
          });
        }

        throw error;
      }
    }
  );

  app.get(
    "/sessions",
    {
      preHandler: requireWorkerAuth
    },
    async (_request, reply) => {
      const sessions = getActiveSessions().map(toPublicSession);

      return reply.code(200).send({
        success: true,
        data: {
          sessions,
          total: sessions.length
        }
      });
    }
  );

  app.get<{ Params: { sessionId: string } }>(
    "/sessions/:sessionId",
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

      return reply.code(200).send({
        success: true,
        data: {
          session: toPublicSession(session)
        }
      });
    }
  );

  app.delete<{ Params: { sessionId: string } }>(
    "/sessions/:sessionId",
    {
      preHandler: requireWorkerAuth
    },
    async (request, reply) => {
      const session = stopSession(request.params.sessionId);

      if (!session) {
        return reply.code(404).send({
          success: false,
          error: {
            code: "SESSION_NOT_FOUND_OR_STOPPED",
            message: "The session does not exist or is already stopped."
          }
        });
      }

      return reply.code(200).send({
        success: true,
        data: {
          session: toPublicSession(session)
        }
      });
    }
  );
}
