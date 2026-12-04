import { and, desc, eq, sql } from "drizzle-orm";
import { jobs as jobsTable } from "@/database/schema/offers/offer";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/database/connection";
import { mailBaseUrl } from "@/services/mail/base-url";
import { mailDelivery } from "@/services/mail/delivery";
import { readNewsletterFrequency } from "@/services/subscriptions/schedule";
import { newsletterMessage } from "../src/services/mail/templates/newsletter-message";

async function main() {
  const to = z.string().email().max(254).parse(process.argv[2]);
  const database = db();
  const jobs = database
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      location: jobsTable.location,
    })
    .from(jobsTable)
    .where(
      and(eq(jobsTable.publication, "published"), eq(jobsTable.status, "open")),
    )
    .orderBy(desc(jobsTable.created_at), sql`rowid DESC`)
    .limit(3)
    .all()
    .map((row) => ({
      id: String(row.id),
      title: String(row.title),
      location: String(row.location),
    }));
  if (!jobs.length) throw Error("No hay ofertas abiertas para el ejemplo.");
  const id = "empleo3f-ejemplo-" + randomUUID();
  const message = newsletterMessage({
    to,
    frequency: readNewsletterFrequency(database),
    base: mailBaseUrl(),
    jobs,
    example: true,
  });
  await mailDelivery(database)(message, id);
  console.log(
    "Ejemplo aceptado por el transporte de correo. Referencia %s.",
    id,
  );
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
