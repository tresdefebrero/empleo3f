import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { publicOfferPath } from "@/lib/offers/public-paths";
import { openOfferReferences } from "@/services/offers/queries";
import { publicPages } from "@/constants/seo";
import { absolute, allowsIndexing, publicOrigin } from "@/lib/seo/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowsIndexing(publicOrigin, (await headers()).get("host"))) return [];
  const openOffers = openOfferReferences();
  return [
    ...Object.keys(publicPages).map((path) => ({ url: absolute(path) })),
    ...openOffers.map((offer) => ({
      url: absolute(publicOfferPath(offer)),
    })),
  ];
}
