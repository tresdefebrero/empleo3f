import type { Database } from "@/types/database/connection";
import { sql } from "drizzle-orm";

export function transaction<T>(
  database: Database,
  work: () => T,
  mode: "read" | "write" = "write",
): T {
  if (!database.$client.isTransaction) {
    return database.transaction(() => ({ result: work() }), {
      behavior: mode === "read" ? "deferred" : "immediate",
    }).result;
  }

  database.run(sql`SAVEPOINT empleo_nested`);
  try {
    const result = work();
    database.run(sql`RELEASE empleo_nested`);
    return result;
  } catch (error) {
    database.run(sql`ROLLBACK TO empleo_nested`);
    database.run(sql`RELEASE empleo_nested`);
    throw error;
  }
}
