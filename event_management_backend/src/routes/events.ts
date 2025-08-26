import type { ServerRoute } from "@hapi/hapi";
import { requireRole } from "../middleware/requireRole";
import { EventController  } from "../controller/events.controller";

const pathPrefix = "/api/events";
export const eventRoutes: ServerRoute[] = [
  { method: "GET", path: `${pathPrefix}`, handler: EventController.listEvents },
  { method: "GET", path: `${pathPrefix}/{id}`, handler: EventController.getEvent },
  {
    method: "POST",
    path: `${pathPrefix}`,
    options: { pre: [requireRole("admin")] },
    handler: EventController.createEvent,
  },
  {
    method: "PUT",
    path: `${pathPrefix}/{id}`,
    options: { pre: [requireRole("admin")] },
    handler: EventController.updateEvent,
  },
  {
    method: "DELETE",
    path: `${pathPrefix}/{id}`,
    options: { pre: [requireRole("admin")] },
    handler: EventController.deleteEvent,
  },
  { method: "GET", 
    path: `${pathPrefix}/upcoming`, 
    handler: EventController.getUpcomingEvents },
];

