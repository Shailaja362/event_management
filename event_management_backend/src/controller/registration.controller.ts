// src/controllers/registration.controller.ts
import { Request, ResponseToolkit } from "@hapi/hapi";
import db from "../db";
import { registrations, events } from "../drizzle";
import { eq } from "drizzle-orm";
import z from "zod";


export const registerEventSchema = z.object({
    eventId: z.string().uuid(),
});

export class RegistrationController {
    static async registerForEvent(req: Request, h: ResponseToolkit) {
        try {
            const parsed = registerEventSchema.safeParse(req.payload ?? {});
            if (!parsed.success) {
                return h.response({ errors: parsed.error.flatten().fieldErrors }).code(400);
            }
            const { eventId } = parsed.data;
            const userId = (req.auth.credentials as any)?.userId;

            if (!userId) {
                return h.response({ error: "Unauthorized" }).code(401);
            }
            const eventRow = await db.select().from(events).where(eq(events.id, eventId));
            if (!eventRow.length) return h.response({ error: "Event not found" }).code(404);
            const [registration] = await db.insert(registrations).values({
                userId,
                eventId,
                createdAt: new Date(),
            }).returning();

            return h.response({
                message: "Registered successfully",
                registration: {
                    ...registration,
                    event: {
                        id: eventRow[0].id,
                        title: eventRow[0].title,
                        date: eventRow[0].date,
                    },
                },
            }).code(201);

        } catch (err: any) {
            return h.response({ error: err.message }).code(400);
        }
    }
    static async listUserRegistrations(req: Request, h: ResponseToolkit) {
        try {
            const userId = (req.auth.credentials as any)?.userId;

            const regs = await db
                .select()
                .from(registrations)
                .leftJoin(events, eq(events.id, registrations.eventId))
                .where(eq(registrations.userId, userId));

            return h.response(regs).code(200);
        } catch (err: any) {
            return h.response({ error: err.message }).code(400);
        }
    }
}
