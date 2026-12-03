"use client";

import { Link } from "@/components/ui/Link";
import { PageContainer } from "@/components/ui/PageContainer";
import { alertsHref, offersHref } from "@/constants/home-sections";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function SiteHeader() {
  const pathname = usePathname(),
    t = useTranslations("nav");
  return (
    <>
      <Link
        navigation="native"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:bg-white focus:p-3 print:hidden"
        href="#contenido"
      >
        {t("skip")}
      </Link>
      <header className="border-b border-line bg-white print:hidden">
        <PageContainer className="flex h-16 items-center justify-between sm:h-20">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-navy sm:gap-3 sm:text-2xl"
            aria-label={t("homeLabel")}
          >
            <span
              className="size-9 shrink-0 bg-[url('/marca-municipal.png')] bg-size-[auto_100%] bg-position-[left_center] bg-no-repeat sm:size-11"
              aria-hidden="true"
            />
            <span className="hidden min-[360px]:inline">
              Empleo <b>3F</b>
            </span>
          </Link>
          <nav
            aria-label={t("primary")}
            className="flex items-center self-stretch"
          >
            {(
              [
                ["/", "home"],
                [offersHref, "jobs", "/ofertas"],
                [alertsHref, "alerts", "/alertas"],
                ["/ayuda", "help", "/ayuda"],
              ] as const
            ).map(([href, key, section]) => (
              <Link
                className="inline-flex items-center border-b-[3px] border-transparent px-1 text-[11px] min-[375px]:px-1.5 font-extrabold text-[#292929] uppercase hover:text-blue aria-[current]:border-[#418dff] aria-[current]:text-[#246cd3] sm:px-4 sm:text-sm lg:text-base"
                key={href}
                href={href}
                aria-current={
                  href === pathname
                    ? "page"
                    : section && pathname.startsWith(section + "/")
                      ? "location"
                      : undefined
                }
              >
                {t(key)}
              </Link>
            ))}
          </nav>
        </PageContainer>
      </header>
    </>
  );
}
