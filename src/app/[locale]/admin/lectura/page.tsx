import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requirePanelAccess } from "@/lib/auth/admin-session";

export default async function ViewerPage() {
  await requirePanelAccess();
  return redirect({ href: "/admin", locale: await getLocale() });
}
