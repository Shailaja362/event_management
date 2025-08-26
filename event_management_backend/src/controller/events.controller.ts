import type { Request, ResponseToolkit } from "@hapi/hapi";
import db from "../db";
import { eq, gte, lte, and } from "drizzle-orm";
import { eventCreateSchema, eventUpdateSchema } from "../schemas/event.schema";
import { events, registrations, users } from "../drizzle";

export class EventController {
  static async createEvent(req: Request, h: ResponseToolkit) {
    try {
      const parsed = eventCreateSchema.safeParse(req.payload ?? {});
      if (!parsed.success) {
        return h.response({ errors: parsed.error.flatten().fieldErrors }).code(400);
      }

      const { title, description, date } = parsed.data;

      const createdBy = (req.auth.credentials as any)?.userId;
      if (!createdBy) {
        return h.response({ error: "Unauthorized" }).code(401);
      }

      const [event] = await db.insert(events).values({
        title,
        description,
        date: new Date(date),
        createdBy,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();

      return h.response({
        message: "Event Created successfully",
        event: {
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.date,
          createdBy: event.createdBy,
        },
      }).code(201);
    } catch (err: any) {
      return h.response({ error: err.message }).code(400);
    }
  }

  static async updateEvent(req: Request, h: ResponseToolkit) {
    try {
      const id = String(req.params.id);
      const parsed = eventUpdateSchema.safeParse(req.payload ?? {});
      if (!parsed.success) {
        return h
          .response({ errors: parsed.error.flatten().fieldErrors })
          .code(400);
      }


      const updateData: any = { ...parsed.data };
      if (updateData.date) {
        updateData.date = new Date(updateData.date);
      }

      const [event] = await db
        .update(events)
        .set(updateData)
        .where(eq(events.id, id))
        .returning();

      if (!event) return h.response({ error: "Event not found" }).code(404);

      return h.response(event).code(200);
    } catch (err: any) {
      return h.response({ error: err.message }).code(400);
    }
  }


  static async listEvents(req: Request, h: ResponseToolkit) {
    const user = req.auth.credentials;

    // 1. Get registered event IDs
    const registeredRows = await db
      .select({ eventId: registrations.eventId })
      .from(registrations)
      .where(eq(registrations.userId, user.userId as string));
    const registeredEventIds = registeredRows.map(r => r.eventId);

    // 2. Get all events
    const allEventsRows = await db.select().from(events);

    // 3. Map with registered true/false
    const allEvents = allEventsRows.map(ev => ({
      ...ev,
      registered: registeredEventIds.includes(ev.id),
    }));
    return h.response(allEvents).code(200);
  }

  static async getEvent(req: Request, h: ResponseToolkit) {
    const id = String(req.params.id);
    const [event] = await db.select().from(events).where(eq(events.id, id));
    if (!event) return h.response({ error: "Event not found" }).code(404);
    return h.response(event).code(200);
  }

  static async deleteEvent(req: Request, h: ResponseToolkit) {
    const id = req.params.id;
    const [event] = await db.delete(events).where(eq(events.id, id)).returning();
    if (!event) return h.response({ error: "Event not found" }).code(404);
    return h.response({ message: "Event deleted successfully!" }).code(200);
  }

static async getUpcomingEvents(req: Request, h: ResponseToolkit) {
  const user = req.auth.credentials;
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  try {
    // Admin: show all events with all registered users
    if (user.role === 'admin') {
      const rows = await db
        .select({
          eventId: events.id,
          title: events.title,
          description: events.description,
          date: events.date,
          createdBy: events.createdBy,
          registeredUser: users.name,
        })
        .from(events)
        .leftJoin(registrations, eq(registrations.eventId, events.id))
        .leftJoin(users, eq(users.id, registrations.userId))
        .where(and(gte(events.date, today), lte(events.date, nextWeek)));

      // Group registered users by event
      const grouped: Record<string, any> = {};
      rows.forEach((row) => {
        if (!grouped[row.eventId]) {
          grouped[row.eventId] = {
            id: row.eventId,
            title: row.title,
            description: row.description,
            date: row.date,
            createdBy: row.createdBy,
            registeredUsers: [],
          };
        }
        if (row.registeredUser) grouped[row.eventId].registeredUsers.push(row.registeredUser);
      });

      return h.response(Object.values(grouped));
    } 
    // Normal user: show all upcoming events, mark if registered
    else {
      const rows = await db
        .select({
          id: events.id,
          title: events.title,
          description: events.description,
          date: events.date,
          createdBy: events.createdBy,
          registeredUserId: registrations.userId,  
        })
        .from(events)
        .leftJoin(
          registrations,
          and(
            eq(registrations.eventId, events.id),
            eq(registrations.userId, user.id as string)  
          )
        )
        .where(and(gte(events.date, today), lte(events.date, nextWeek)));

      // Map events with registration flag
      const upcomingEvents = rows.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        date: row.date,
        createdBy: row.createdBy,
        registered: !!row.registeredUserId, // true if user already registered
      }));

      return h.response(upcomingEvents);
    }
  } catch (err) {
    console.error('Error in getUpcomingEvents:', err);
    return h.response({ message: 'Internal server error' }).code(500);
  }
}



}




