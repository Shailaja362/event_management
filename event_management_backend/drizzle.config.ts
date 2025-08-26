import { defineConfig } from "drizzle-kit";
import { env } from "./src/config/env";


export default defineConfig({
  schema: "./src/drizzle/index.ts", 
  out: "./drizzle",
   dialect: "postgresql", 
   dbCredentials: {
    url: env.DATABASE_URL,
  },
   migrations: {
    table: "__drizzle_migrations",
    schema: "public",
  },
   verbose: true,
   strict: true,
});