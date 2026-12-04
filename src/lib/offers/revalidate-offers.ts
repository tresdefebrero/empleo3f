import { revalidatePath, revalidateTag } from "next/cache";
import { publicOffersTag } from "@/constants/offers/cache";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";

export async function revalidateOfferViews(id?: string) {
  revalidateTag(publicOffersTag, { expire: 0 });
  revalidatePath("/sitemap.xml");

  const key = id === undefined ? "[id]" : encodeURIComponent(id);
  await revalidateLocalized([
    "/",
    "/admin",
    "/admin/ofertas",
    "/admin/ofertas/archivo",
    "/admin/postulaciones",
    "/ofertas/" + key,
    "/ofertas/" + key + "/postular",
    "/admin/ofertas/" + key,
  ]);
}
