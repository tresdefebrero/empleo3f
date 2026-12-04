import type { SortQuery, TableSort } from "@/types/tables/sort";
import {
  and,
  count,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import {
  applicantSortColumns,
  applicationSortColumns,
} from "@/constants/admin/sort";
import {
  adminApplicationPageSize,
  applicationPageSize,
} from "@/constants/pagination";
import { sqlOrder } from "@/database/sql-order";
import { tableSort } from "@/utils/tables/sort";
import { pageBounds } from "@/utils/tables/pagination";
import { demoApplicationProfiles } from "@/data/applications/demo";
import { db } from "@/database/connection";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import { transaction } from "@/database/transaction";

export function listJobApplications(
  jobId: string,
  requestedPage = 1,
  applicationId?: string,
  sortQuery: SortQuery = {},
) {
  const order = sqlOrder(
    applicantSortColumns,
    tableSort(sortQuery, applicantSortColumns, "fecha", "desc"),
    "rowid DESC",
  );
  const database = db();
  return transaction(
    database,
    () => {
      if (
        !database
          .select({ exists: sql<number>`1` })
          .from(jobs)
          .where(eq(jobs.id, jobId))
          .get()
      )
        return null;
      const total = Number(
        database
          .select({ n: count() })
          .from(applications)
          .where(eq(applications.job_id, jobId))
          .get()?.n || 0,
      );
      const { page: initialPage, pages } = pageBounds(
        total,
        Number.isFinite(requestedPage) ? Math.trunc(requestedPage) : 1,
        applicationPageSize,
      );
      let page = initialPage;
      if (applicationId) {
        const ranks = database
          .select({
            id: applications.id,
            position:
              sql<number>`row_number() OVER (ORDER BY ${sql.raw(order)})`
                .mapWith(Number)
                .as("position"),
          })
          .from(applications)
          .where(eq(applications.job_id, jobId))
          .as("application_ranks");
        const rank = database
          .select({ position: ranks.position })
          .from(ranks)
          .where(eq(ranks.id, applicationId))
          .get();
        if (!rank) return null;
        page = Math.floor((rank.position - 1) / applicationPageSize) + 1;
      }
      const items = database
        .select({
          id: applications.id,
          name: applications.name,
          email: applications.email,
          phone: applications.phone,
          created_at: applications.created_at,
          reviewed_at: applications.reviewed_at,
          dismissed_at: applications.dismissed_at,
        })
        .from(applications)
        .where(eq(applications.job_id, jobId))
        .orderBy(sql.raw(order))
        .limit(applicationPageSize)
        .offset((page - 1) * applicationPageSize)
        .all()
        .map((row) => ({
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          phone: String(row.phone),
          createdAt: String(row.created_at),
          reviewedAt: row.reviewed_at ? String(row.reviewed_at) : null,
          dismissed: row.dismissed_at !== null,
        }));
      return { items, page, pages, total };
    },
    "read",
  );
}

export function listAdminApplications({
  q,
  oferta,
  estado,
  pagina,
  sort,
}: {
  q: string;
  oferta: string;
  estado: "" | "nuevas" | "descartadas";
  pagina: string;
  sort: TableSort;
}) {
  const database = db();
  const query = "%" + q.trim().replace(/[\\%_]/g, "\\$&") + "%";
  const review =
    estado === "nuevas"
      ? and(isNull(applications.reviewed_at), isNull(applications.dismissed_at))
      : estado === "descartadas"
        ? isNotNull(applications.dismissed_at)
        : undefined;
  const filter = and(
    review,
    sql`
    (${oferta}='' OR ${applications.job_key}=${oferta})
      AND (${applications.name} LIKE ${query} ESCAPE '\\' OR ${applications.email} LIKE ${query} ESCAPE '\\')
  `,
  );
  const total =
    database.select({ n: count() }).from(applications).where(filter).get()?.n ??
    0;
  const { page, pages, offset } = pageBounds(
    total,
    Math.floor(Number(pagina) || 1),
    adminApplicationPageSize,
  );
  const results = database
    .select({
      id: applications.id,
      job_title: applications.job_title,
      name: applications.name,
      email: applications.email,
      phone: applications.phone,
      created_at: applications.created_at,
      reviewed_at: applications.reviewed_at,
      dismissed_at: applications.dismissed_at,
    })
    .from(applications)
    .where(filter)
    .orderBy(sql.raw(sqlOrder(applicationSortColumns, sort, "rowid DESC")))
    .limit(adminApplicationPageSize)
    .offset(offset)
    .all();
  const options = database
    .select({ key: jobs.id, title: jobs.title })
    .from(jobs)
    .unionAll(
      database
        .select({
          key: applications.job_key,
          title: sql<string>`max(${applications.job_title}) || ' (eliminada)'`.as("title"),
        })
        .from(applications)
        .where(isNull(applications.job_id))
        .groupBy(applications.job_key),
    )
    .orderBy(sql`title`)
    .all();
  return { total, page, pages, results, options };
}

export function searchAdminApplications({
  query,
  page: requestedPage,
  offerId,
  status,
  orden,
  dir,
}: {
  query: string;
  page: number;
  offerId?: string;
  status?: "new" | "reviewed" | "dismissed";
} & SortQuery) {
  const database = db();
  const order = orden
    ? sqlOrder(
        applicationSortColumns,
        tableSort({ orden, dir }, applicationSortColumns, "fecha", "desc"),
        "id ASC",
      )
    : "created_at DESC, id ASC";
  const filter = and(
    offerId ? eq(applications.job_key, offerId) : undefined,
    status === "new"
      ? and(
          isNull(applications.reviewed_at),
          isNull(applications.dismissed_at),
        )
      : status === "reviewed"
        ? and(
            isNotNull(applications.reviewed_at),
            isNull(applications.dismissed_at),
          )
        : status === "dismissed"
          ? isNotNull(applications.dismissed_at)
          : undefined,
    query
      ? or(
          sql`instr(lower(${applications.name}), lower(${query})) > 0`,
          sql`instr(lower(${applications.email}), lower(${query})) > 0`,
        )
      : undefined,
  );
  const total =
    database
      .select({ total: count() })
      .from(applications)
      .where(filter)
      .get()?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / adminApplicationPageSize));
  const page = Math.min(requestedPage, pages);
  const rows = database
    .select({
      id: applications.id,
      offerId: applications.job_key,
      title: applications.job_title,
      name: applications.name,
      email: applications.email,
      phone: applications.phone,
      createdAt: applications.created_at,
      reviewedAt: applications.reviewed_at,
      dismissedAt: applications.dismissed_at,
    })
    .from(applications)
    .where(filter)
    .orderBy(sql.raw(order))
    .limit(adminApplicationPageSize)
    .offset((page - 1) * adminApplicationPageSize)
    .all();
  return { total, page, pages, rows };
}

export function applicationOfferPublication(
  jobId: string,
  applicationId: string,
) {
  return db()
    .select({ publication: jobs.publication })
    .from(jobs)
    .innerJoin(applications, eq(applications.job_key, jobs.id))
    .where(and(eq(jobs.id, jobId), eq(applications.id, applicationId)))
    .get()?.publication;
}

const reviewStatus = sql<"dismissed" | "reviewed" | "new">`CASE
    WHEN ${applications.dismissed_at} IS NOT NULL THEN 'dismissed'
    WHEN ${applications.reviewed_at} IS NOT NULL THEN 'reviewed'
    ELSE 'new' END`;

export function applicationCountsByReviewStatus() {
  return db().select({ status: reviewStatus, total: count() }).from(applications).groupBy(reviewStatus).all();
}

export function listViewerDemoApplications() {
  const rows = db().select({ id: applications.id, offer: jobs.title, status: reviewStatus })
    .from(applications)
    .innerJoin(jobs, eq(applications.job_id, jobs.id))
    .where(and(
      eq(jobs.publication, "published"),
      inArray(applications.id, demoApplicationProfiles.map(profile => profile.id)),
    ))
    .all();
  const byId = new Map(rows.map(row => [row.id, row]));
  return demoApplicationProfiles.flatMap(({ id, name }) => {
    const row = byId.get(id);
    return row ? [{ ...row, name }] : [];
  });
}
