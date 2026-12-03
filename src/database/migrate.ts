import type { Database } from "@/types/database/connection";
import { resolve } from "node:path";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-sqlite/migrator";

const migrationsTable = "__drizzle_migrations";

export function migrateDatabase(database: Database) {
  const tables = database.all<{ name: string }>(
    sql`SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT GLOB 'sqlite_*'`,
  );
  if (tables.length && !tables.some(({ name }) => name === migrationsTable)) {
    throw new Error(
      "La base seleccionada pertenece al esquema anterior. Configurá EMPLEO_DATA_DIR con un directorio nuevo para iniciar la base con Drizzle.",
    );
  }

  migrate(database, {
    migrationsFolder: resolve("drizzle"),
    migrationsTable,
  });
}
