import { pgTable, uuid, text, timestamp, integer, varchar } from "drizzle-orm/pg-core";
import { users } from "./users";
 
export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  date: timestamp('date').notNull(),
  createdBy: uuid().notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export default events;