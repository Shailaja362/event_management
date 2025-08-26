import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "./config/env";
import * as schema from "./drizzle";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
});

const db = drizzle({ client: pool, schema, logger: true });

export default db;