import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { openOfferIds } from "@/services/offers/queries";
import { publicPages } from "@/constants/seo";
import { absolute, allowsIndexing, publicOrigin } from "@/lib/seo/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowsIndexing(publicOrigin, (await headers()).get("host"))) return [];
  const openOffers = openOfferIds();
  return [
    ...Object.keys(publicPages).map((path) => ({ url: absolute(path) })),
    ...openOffers.map(({ id }) => ({
      url: absolute("/ofertas/" + encodeURIComponent(String(id))),
    })),
  ];
}
