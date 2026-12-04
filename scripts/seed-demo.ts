import { lstatSync, realpathSync } from "node:fs";
import { isAbsolute } from "node:path";
import { databasePath, openDatabase } from "@/database/connection";
import { seedFixtures } from "./seed-fixtures";

const demoOrigin = "https://empleo3f.vacainteligente.com";
const path = databasePath();
if (
  process.argv.length !== 3 ||
  process.argv[2] !== "--confirm-demo" ||
  process.env.NODE_ENV !== "production" ||
  process.env.APP_BASE_URL !== demoOrigin ||
  !isAbsolute(process.env.EMPLEO_DATA_DIR || "")
) {
  throw new Error(
    `Usá --confirm-demo con NODE_ENV=production, APP_BASE_URL=${demoOrigin} y la ruta absoluta EMPLEO_DATA_DIR de la demo.`,
  );
}
if (!lstatSync(path, { throwIfNoEntry: false })?.isFile() || realpathSync(path) !== path) {
  throw new Error("La carga DEMO requiere una base migrada en el directorio de datos real.");
}

const database = openDatabase();
try {
  console.log("Registros DEMO agregados:", seedFixtures(database, "demo"));
} finally {
  database.$client.close();
}
