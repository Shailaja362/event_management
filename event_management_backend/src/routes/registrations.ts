import type { ServerRoute } from "@hapi/hapi";
import { RegistrationController } from "../controller/registration.controller";
const pathPrefix = "/api/events/registration";
export const registerRoute: ServerRoute[] = [
 
  {
    method: "POST",
    path: `${ pathPrefix }/{id}`,
    handler: RegistrationController.registerForEvent,
  },
  {
    method: "GET",
    path: `${ pathPrefix }`,
    handler: RegistrationController.listUserRegistrations,
  },
  {
    method: "GET",
    path: `${ pathPrefix }/{id}`,
    handler: RegistrationController.listUserRegistrations,
  },
 
];
