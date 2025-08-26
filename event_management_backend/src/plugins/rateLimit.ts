// src/plugins/rateLimit.ts
import { Server, Request, ResponseToolkit } from "@hapi/hapi";

interface RequestCount {
  count: number;
  lastRequest: number;
}

const requestCounts: Record<string, RequestCount> = {};

export const rateLimiterPlugin = {
  name: "rateLimiterPlugin",
  version: "1.0.0",
  register: async (server: Server) => {
    server.ext("onRequest", (request: Request, h: ResponseToolkit) => {
      if (!request.path.startsWith("/auth")) {
        return h.continue;
      }

      const ip = request.info.remoteAddress ?? "unknown";
      const now = Date.now();

      if (!requestCounts[ip] || now - requestCounts[ip].lastRequest > 60000) {
        requestCounts[ip] = { count: 1, lastRequest: now };
      } else {
        requestCounts[ip].count += 1;
        requestCounts[ip].lastRequest = now;
      }

      if (requestCounts[ip].count > 5) {
        return h.response({ error: "Too many requests" }).takeover().code(429);
      }

      return h.continue;
    });
  },
};
