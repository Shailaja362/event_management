import { pgTable, uuid, timestamp, varchar, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum('role', ['user', 'admin']);

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 200 }).notNull().unique(),
  password: varchar('password' , { length: 255 }).notNull(),
  role: roleEnum('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow(),
  updatededAt: timestamp('updated_at').defaultNow()
});

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid().notNull().references(() => users.id),
  token: varchar("token", { length: 500 }).notNull(),  // <-- stored refresh token
  createdAt: timestamp("created_at").defaultNow(),
});