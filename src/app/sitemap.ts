import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { absolute, allowsIndexing, publicOrigin, publicPages } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowsIndexing(publicOrigin, (await headers()).get("host"))) return [];
  const openOffers = db().prepare("SELECT id FROM jobs WHERE publication='published' AND status='open' ORDER BY id").all();
  return [
    ...Object.keys(publicPages).map(path => ({ url: absolute(path) })),
    ...openOffers.map(({id}) => ({ url: absolute("/ofertas/" + encodeURIComponent(String(id))) })),
  ];
}
