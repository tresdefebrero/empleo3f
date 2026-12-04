import { existsSync } from "node:fs";
import { and, eq } from "drizzle-orm";
import { demoEmailDomain } from "@/constants/demo";
import { hourMs } from "@/constants/time";
import { demoApplicationProfiles } from "@/data/applications/demo";
import { databasePath, openDatabase } from "@/database/connection";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import { transaction } from "@/database/transaction";
import { formatSqliteTimestamp } from "@/utils/date/sqlite";
import { sampleCv } from "./seed-fixtures";

if (process.argv[2] !== "--confirm-demo" || !existsSync(databasePath()) ||
    process.env.APP_BASE_URL !== "https://empleo3f.vacainteligente.com") {
  throw new Error("Esta carga requiere --confirm-demo, la URL de la demo y su base existente.");
}
const database = openDatabase();
try {
  const cv = sampleCv(true);
  const now = Date.now();
  const added = transaction(database, () => {
    let inserted = 0;
    for (const [index, profile] of demoApplicationProfiles.entries()) {
      if (database.select({ id: applications.id }).from(applications).where(eq(applications.id, profile.id)).get()) continue;
      const offer = database.select({ title: jobs.title }).from(jobs).where(and(
        eq(jobs.id, profile.offerId), eq(jobs.publication, "published"), eq(jobs.status, "open"),
      )).get();
      if (!offer) throw new Error("La oferta de referencia ya no está abierta: " + profile.offerId);
      const created = now - (index + 1) * hourMs;
      const reviewed = index % 3 !== 0;
      database.insert(applications).values({
        id: profile.id, job_id: profile.offerId, job_key: profile.offerId, job_title: offer.title,
        name: profile.name, email: profile.id + "@" + demoEmailDomain, phone: "00000000" + String(index + 1).padStart(2, "0"),
        answers: JSON.stringify([{ label: "Experiencia (DEMO)", answer: profile.experience }]),
        cv, created_at: formatSqliteTimestamp(created),
        reviewed_at: reviewed ? formatSqliteTimestamp(created + hourMs / 2) : null,
        dismissed_at: index % 3 === 2 ? formatSqliteTimestamp(created + hourMs) : null,
      }).run();
      inserted++;
    }
    return inserted;
  });
  console.log("Postulaciones DEMO agregadas:", added);
} finally {
  database.$client.close();
}
