import { revalidatePath, revalidateTag } from "next/cache";
import { publicOffersTag } from "@/constants/offers/cache";

export function revalidatePublicOffers() {
  revalidateTag(publicOffersTag, { expire: 0 });
  revalidatePath("/sitemap.xml");
}
