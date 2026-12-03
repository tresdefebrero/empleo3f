import type { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/node-sqlite";

export function connectDatabase(client: DatabaseSync) {
  return drizzle({ client });
}

export type Database = ReturnType<typeof connectDatabase>;
