import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

type Db = ReturnType<typeof drizzle>;

const globalForDb = globalThis as typeof globalThis & {
  __stPool?: Pool;
  __stDb?: Db;
};

function getPool(): Pool {
  if (!globalForDb.__stPool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is required");
    }
    globalForDb.__stPool = new Pool({ connectionString: databaseUrl });
  }
  return globalForDb.__stPool;
}

function getDb(): Db {
  if (!globalForDb.__stDb) {
    globalForDb.__stDb = drizzle(getPool());
  }
  return globalForDb.__stDb;
}

function lazy<T extends object>(factory: () => T): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      const instance = factory() as unknown as Record<string | symbol, unknown>;
      const value = instance[prop];
      return typeof value === "function"
        ? (value as (...args: unknown[]) => unknown).bind(instance)
        : value;
    },
  });
}

/**
 * Lazily-initialized database client.
 *
 * Pool creation is deferred until the first query so that `next build`
 * (which imports every route module to collect page data) does not require
 * DATABASE_URL to be present at build time — e.g. on Vercel, where the
 * variable is only injected at runtime. The clear "DATABASE_URL is required"
 * error is still thrown on the first actual database access.
 */
export const db = lazy(getDb);

/** Lazily-initialized pool (used by the seed script to close connections). */
export const pool = lazy(getPool);
