import { databasePath, openDatabase } from "@/database/connection";
import { migrateDatabase } from "@/database/migrate";

const database = openDatabase();
try {
  migrateDatabase(database);
  console.log(`Migraciones al día en ${databasePath()}.`);
} finally {
  database.$client.close();
}
