import { and, eq, gt, lte, notExists, notLike, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { demoOfferIdPrefix } from "@/constants/demo";
import { jobs } from "@/database/schema/offers/offer";
import { jobPublications } from "@/database/schema/offers/publication";
import { mailOutbox } from "@/database/schema/subscriptions/outbox";
import { sectorName } from "@/lib/offers/job-sectors";
import type { Database } from "@/types/database/connection";
import type { NewsletterBatch } from "@/types/subscriptions/newsletter";

const registeredConnections = new WeakSet<Database["$client"]>();
function registerEmploymentSector(database: Database) {
  if (registeredConnections.has(database.$client)) return;
  database.$client.function(
    "employment_sector",
    { deterministic: true },
    (title) => sectorName(String(title)),
  );
  registeredConnections.add(database.$client);
}

export function newsletterOffers(
  database: Database,
  subscriber: number,
  active: string,
  batch: NewsletterBatch,
) {
  registerEmploymentSector(database);
  const latest = alias(jobPublications, "latest");
  const latestPublication = database
    .select({ id: sql<number>`max(${latest.id})` })
    .from(latest)
    .where(eq(latest.job_id, jobs.id));
  const previouslySent = database
    .select({ id: mailOutbox.id })
    .from(mailOutbox)
    .where(
      and(
        eq(mailOutbox.subscriber, subscriber),
        eq(mailOutbox.kind, "job"),
        eq(mailOutbox.event, jobPublications.id),
        eq(mailOutbox.sent, 1),
      ),
    );
  return database
    .select({ id: jobs.id, title: jobs.title, location: jobs.location })
    .from(jobPublications)
    .innerJoin(jobs, eq(jobs.id, jobPublications.job_id))
    .where(
      and(
        or(
          gt(jobPublications.id, batch.start),
          sql`${jobPublications.id} IN (SELECT value FROM json_each(${JSON.stringify(batch.carried || [])}))`,
        ),
        lte(jobPublications.id, batch.end),
        notExists(previouslySent),
        eq(jobs.status, "open"),
        eq(jobs.publication, "published"),
        notLike(jobs.id, demoOfferIdPrefix + "%"),
        eq(jobPublications.id, latestPublication),
        sql`(${active} = '[]' OR employment_sector(${jobs.title}) IN (SELECT value FROM json_each(${active})))`,
      ),
    )
    .orderBy(jobPublications.id)
    .all();
}
