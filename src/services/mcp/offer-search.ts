import type { Job } from "@/types/offers/offer";
import { foldText } from "@/utils/text/fold";

export function filterMcpOffers<T extends Pick<Job, "id" | "title" | "location">>(
  offers: readonly T[],
  query: string,
) {
  const term = foldText(query, "es");
  if (!term) return offers;

  return offers.filter(({ id, title, location }) =>
    foldText([id, title, location].join(" "), "es").includes(term),
  );
}
