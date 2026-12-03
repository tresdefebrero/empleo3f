import { setTimeout as delay } from "node:timers/promises";
import { db } from "@/services/database/connection";
import { deliverQueuedMail } from "../src/services/mail/mail-worker";

async function run() {
  const once = process.argv.includes("--once");
  do {
    const result = await deliverQueuedMail(db());
    if (result.sent || result.failed)
      console.info(
        "Correos entregados: %d. Reintentos pendientes: %d.",
        result.sent,
        result.failed,
      );
    if (once) break;
    await delay(result.sent >= 50 ? 50 : 15000);
  } while (true);
}
run().catch(() => {
  console.error(
    "No se pudo ejecutar el servicio de correo. Verificá la base y la configuración.",
  );
  process.exitCode = 1;
});
