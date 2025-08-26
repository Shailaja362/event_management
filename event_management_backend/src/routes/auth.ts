import type { ServerRoute } from "@hapi/hapi";
import { registerHandler , loginHandler ,  refreshHandler, getAllUser } from "../controller/auth.controller";
const pathPrefix = "/api";
export const authRoutes: ServerRoute[] = [
  { method: "POST", path: `${pathPrefix}/register`, handler: registerHandler },
  { method: "POST", path: `${pathPrefix}/login`, handler: loginHandler },
  { method: "POST", path: `${pathPrefix}/refresh`, handler: refreshHandler },
  { method: "GET", path: `${pathPrefix}/getuser`, handler: getAllUser }
];
