import { and, eq } from "drizzle-orm";
import { jobs } from "@/lib/data/schema";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { db } from "@/lib/data/db";
import { publicPages } from "@/constants/seo";
import { absolute, allowsIndexing, publicOrigin } from "@/lib/seo/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowsIndexing(publicOrigin, (await headers()).get("host"))) return [];
  const openOffers = db()
    .select({ id: jobs.id })
    .from(jobs)
    .where(and(eq(jobs.publication, "published"), eq(jobs.status, "open")))
    .orderBy(jobs.id)
    .all();
  return [
    ...Object.keys(publicPages).map((path) => ({ url: absolute(path) })),
    ...openOffers.map(({ id }) => ({
      url: absolute("/ofertas/" + encodeURIComponent(String(id))),
    })),
  ];
}
