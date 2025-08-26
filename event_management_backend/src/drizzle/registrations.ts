
import { pgTable, uuid, timestamp, integer} from "drizzle-orm/pg-core";
import { users } from "./users";
import { events } from "./events";

export const registrations = pgTable('registrations', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid().notNull().references(() => users.id),
  eventId:  uuid().notNull().references(() => events.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatededAt: timestamp('updated_at').defaultNow()
});

export default registrations;