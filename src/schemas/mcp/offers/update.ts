import { offerInput } from "./create";
import { revisedOffer } from "./revision";

export const offerUpdate = revisedOffer.extend({ offer: offerInput });
