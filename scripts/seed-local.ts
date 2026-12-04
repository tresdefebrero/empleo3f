import { existsSync, realpathSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { databasePath, openDatabase } from "@/database/connection";
import { seedFixtures } from "./seed-fixtures";

const path = databasePath();
const localPath = relative(resolve(".data"), path);
const url = new URL(process.env.APP_BASE_URL || "http://localhost:3413");
if (
  process.env.NODE_ENV === "production" ||
  url.protocol !== "http:" ||
  !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
  (process.env.MAIL_TRANSPORT && process.env.MAIL_TRANSPORT !== "local") ||
  isAbsolute(localPath) ||
  localPath.split(sep).includes("..") ||
  !existsSync(path) ||
  realpathSync(path) !== join(realpathSync("."), ".data", localPath)
) {
  throw new Error(
    "Esta carga requiere una base local bajo .data. Preparala con npm run db:migrate.",
  );
}

const database = openDatabase();
try {
  const { ofertas, postulaciones, propuestas } = seedFixtures(database, "local");
  console.log("Registros sintéticos agregados:", { ofertas, postulaciones, propuestas });
} finally {
  database.$client.close();
}
