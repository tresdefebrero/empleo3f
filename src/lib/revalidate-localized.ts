import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";

export async function revalidateLocalized(paths: readonly string[]) {
  const locale = await getLocale();
  for (const path of paths) {
    if (path.includes("[") && path.includes("]")) {
      revalidatePath("/[locale]" + path, "page");
    } else {
      revalidatePath("/" + locale + (path === "/" ? "" : path));
    }
  }
}
