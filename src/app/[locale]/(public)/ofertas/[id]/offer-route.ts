import { defaultLocale } from "@/i18n/locales";
import { redirect } from "@/i18n/navigation";
import {
  publicApplicationPath,
  publicOfferPath,
  publicOfferSegment,
} from "@/lib/offers/public-paths";
import { publicOfferDetails } from "@/services/offers/public-queries";
import type { PublicOfferRouteProps } from "@/types/offers/public-route";
import { notFound } from "next/navigation";

export async function readOfferRoute(
  { params, searchParams }: PublicOfferRouteProps,
  application = false,
) {
  const { id, locale } = await params;
  if (locale !== defaultLocale) notFound();
  const offer = await publicOfferDetails(id);
  if (!offer) notFound();
  if (id === publicOfferSegment(offer.job)) return offer;

  const path = application ? publicApplicationPath(offer.job) : publicOfferPath(offer.job);
  const query = new URLSearchParams();
  for (const [name, values] of Object.entries(await searchParams)) {
    if (values === undefined) continue;
    for (const value of Array.isArray(values) ? values : [values]) {
      query.append(name, value);
    }
  }
  return redirect({ href: query.size ? path + "?" + query : path, locale });
}
