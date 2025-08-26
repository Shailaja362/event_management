import type { Lifecycle, Request, ResponseToolkit } from "@hapi/hapi";
import Boom from "@hapi/boom";
import { AuthCreds } from "../types/auth";

 

export function requireRole(role: "admin" | "user"): Lifecycle.Method {
  return (request: Request, h: ResponseToolkit) => {
          const creds = request.auth.credentials as unknown as AuthCreds;
    if (!creds) {
      throw Boom.unauthorized("Authentication required");
    }

    if (role === "admin" && creds.role !== "admin") {
      throw Boom.forbidden("Admin role required");
    }

     return h.continue;
  };
}
