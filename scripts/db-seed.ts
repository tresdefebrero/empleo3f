import { openDatabase } from "@/services/database/connection";
import { seedCatalog } from "../src/services/offers/seed-catalog";

const database = openDatabase();
try {
  const count = seedCatalog(database);
  console.log(
    count === 0
      ? "El catálogo inicial ya está cargado."
      : `Ofertas iniciales cargadas: ${count}.`,
  );
} finally {
  database.$client.close();
}
