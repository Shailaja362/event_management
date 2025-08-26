// src/plugins/logger.ts
import { Server, Request, ResponseToolkit } from "@hapi/hapi";

export const loggerPlugin = {
  name: "loggerPlugin",
  version: "1.0.0",
  register: async (server: Server) => {
    server.ext("onRequest", (request: Request, h: ResponseToolkit) => {
      (request.app as any).startTime = Date.now();
      return h.continue;
    });

    server.ext("onPreResponse", (request: Request, h: ResponseToolkit) => {
      const startTime = (request.app as any).startTime || Date.now();
      const duration = Date.now() - startTime;
      return h.continue;
    });
  },
};
