import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { absolute, publicPages } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const openOffers = db().prepare("SELECT id FROM jobs WHERE publication='published' AND status='open' ORDER BY id").all();
  return [
    ...Object.keys(publicPages).map(path => ({ url: absolute(path) })),
    ...openOffers.map(({id}) => ({ url: absolute("/ofertas/" + encodeURIComponent(String(id))) })),
  ];
}
