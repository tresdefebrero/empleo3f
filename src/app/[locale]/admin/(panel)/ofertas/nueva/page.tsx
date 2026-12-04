import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";

import { ArrowLeft } from "@/assets/icons";

import { requireAdmin } from "@/lib/auth/admin-session";
import { getTranslations } from "next-intl/server";
import { Editor } from "../editor";

export default async function NewJob() {
  await requireAdmin();
  const [t, nav, breadcrumbs] = await Promise.all([
    getTranslations("adminOfferEditor.pages"),
    getTranslations("adminNavigation.sections"),
    getTranslations("breadcrumbs"),
  ]);
  return (
    <>
      <nav
        aria-label={breadcrumbs("label")}
        className="mt-3 text-sm text-slate-600"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/admin" variant="inline">
              {nav("overview")}
            </Link>
          </li>
          <li>
            <span aria-hidden="true">/ </span>
            <Link href="/admin/ofertas" variant="inline">
              {nav("offers")}
            </Link>
          </li>
          <li aria-current="page">
            <span aria-hidden="true">/ </span>{t("create")}
          </li>
        </ol>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading as="h1" variant="page" className="my-6">
          {t("create")}
        </Heading>
        <Link href="/admin/ofertas" variant="secondary">
          <ArrowLeft size={16} aria-hidden />
          {t("backToOffers")}
        </Link>
      </div>
      <Editor />
    </>
  );
}
