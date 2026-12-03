import { offerPublication } from "@/schemas/offers/publication";
import { revisedOffer } from "./revision";

export const offerPublicationChange = revisedOffer.extend({
  publication: offerPublication,
});
