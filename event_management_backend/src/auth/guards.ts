import type { Request, ResponseToolkit, Server } from "@hapi/hapi";
import jwt from "jsonwebtoken";
import Boom from "@hapi/boom";
import { env } from "../config/env";

export function registerJwtGuard(server: Server) {
  server.ext("onPreHandler", async (request: Request, h: ResponseToolkit) => {
    const publicPaths = ["/api/login", "/api/register","/api/refresh"]; 
    if (publicPaths.includes(request.path)) {
      return h.continue;
    }

    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw Boom.unauthorized("Missing or invalid token");
    }

    try {
      const token = authHeader.split(" ")[1];
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET!);
      (request as any).auth = { credentials: payload };
      return h.continue;
    } catch {
      throw Boom.unauthorized("Invalid or expired token");
    }
  });
}
