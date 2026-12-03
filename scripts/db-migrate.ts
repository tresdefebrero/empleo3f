import { databasePath, openDatabase } from "@/services/database/connection";
import { migrateDatabase } from "@/services/database/migrate";

const database = openDatabase();
try {
  migrateDatabase(database);
  console.log(`Migraciones al día en ${databasePath()}.`);
} finally {
  database.$client.close();
}
