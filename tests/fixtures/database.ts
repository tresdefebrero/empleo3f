import { db } from "@/database/connection";
import { migrateDatabase } from "@/database/migrate";
import { seedCatalog } from "@/services/offers/seed-catalog";

export function prepareTestDatabase(source?: unknown) {
  const database = db();
  migrateDatabase(database);
  seedCatalog(database, source);
  return database;
}
