import { db } from "@/services/database/connection";
import { migrateDatabase } from "@/services/database/migrate";
import { seedCatalog } from "@/services/offers/seed-catalog";

export function prepareTestDatabase(source?: unknown) {
  const database = db();
  migrateDatabase(database);
  seedCatalog(database, source);
  return database;
}
