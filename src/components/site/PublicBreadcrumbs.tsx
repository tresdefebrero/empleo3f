import type { Breadcrumb as Crumb } from "@/types/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/StructuredData";
import { Link } from "@/components/ui/Link";

import { getTranslations } from "next-intl/server";
import { offersHref } from "@/constants/home-sections";
import { ChevronRight } from "@/assets/icons";
import { absolute } from "@/lib/seo/seo";

export async function offersBreadcrumb(): Promise<Crumb> {
  const t = await getTranslations("nav");
  return { name: t("jobs"), path: offersHref };
}

export async function PublicBreadcrumbs({
  items = [],
  schema = true,
}: {
  items?: Crumb[];
  schema?: boolean;
}) {
  const nav = await getTranslations("nav");
  const t = await getTranslations("breadcrumbs");
  const crumbs = [{ name: nav("home"), path: "/" }, ...items];
  return (
    <>
      {schema && items.length > 0 && (
        <JsonLd
          data={{
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((crumb, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: crumb.name,
              item: absolute(crumb.path),
            })),
          }}
        />
      )}
      <nav
        aria-label={t("label")}
        className="py-2 text-sm leading-6 text-navy print:hidden"
      >
        <ol className="flex flex-wrap items-baseline gap-x-2">
          {crumbs.map((crumb, i) => (
            <li
              key={crumb.path}
              className="inline-flex min-w-0 items-baseline gap-2"
            >
              {i > 0 && (
                <ChevronRight
                  aria-hidden
                  size={13}
                  className="shrink-0 self-center text-slate-500"
                />
              )}
              {i === crumbs.length - 1 ? (
                <span aria-current="page" className="break-words">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="underline underline-offset-2 hover:text-blue"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
