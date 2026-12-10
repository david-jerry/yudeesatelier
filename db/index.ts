import { config } from "@/config";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { Pool as NeonPool } from "@neondatabase/serverless";
import { Pool as PgPool } from "pg";
import * as schemas from "@/db/models";

/**
 * Driver choice is explicit: Neon's serverless driver only when the database is hosted
 * on neon.tech (or DB_DRIVER=neon); plain `pg` everywhere else, including local dev.
 */
const isNeonHost = (url: string): boolean => {
    try {
        return new URL(url).hostname.endsWith("neon.tech");
    } catch {
        return false;
    }
};

const driver = config.DB_DRIVER ?? (isNeonHost(config.DATABASE_URL) ? "neon" : "pg");
const logger = config.NODE_ENV === "development";

const createDb = () => {
    if (driver === "neon") {
        return drizzleNeon(new NeonPool({ connectionString: config.DATABASE_URL }), {
            schema: schemas,
            casing: "snake_case",
            logger,
        });
    }
    return drizzlePg(
        new PgPool({
            connectionString: config.DATABASE_URL,
            max: 10,
            idleTimeoutMillis: 30_000,
            connectionTimeoutMillis: 5_000,
        }),
        { schema: schemas, casing: "snake_case", logger },
    );
};

type Db = ReturnType<typeof drizzlePg<typeof schemas>>;

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __yaDb?: Db };
const db: Db = globalForDb.__yaDb ?? (createDb() as unknown as Db);
if (config.NODE_ENV !== "production") globalForDb.__yaDb = db;

export default db;
export type DbConfig = typeof db;
export type DbTransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];
