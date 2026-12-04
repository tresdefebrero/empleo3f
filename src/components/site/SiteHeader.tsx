"use client";

import { Link } from "@/components/ui/Link";
import { PageContainer } from "@/components/ui/PageContainer";
import { alertsHref, offersHref } from "@/constants/home-sections";
import { employerLinks } from "@/constants/navigation/employment";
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
        <PageContainer className="flex flex-wrap items-center justify-between gap-x-3 py-2 sm:min-h-20">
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
            className="grid w-full grid-cols-3 sm:flex sm:w-auto sm:flex-wrap"
          >
            {(
              [
                ["/", "home"],
                [offersHref, "jobs", "/ofertas"],
                [alertsHref, "alerts", "/alertas"],
                ["/empleadores", "employers"],
                [employerLinks.firstJob, "firstJob"],
                ["/ayuda", "help", "/ayuda"],
              ] as const
            ).map(([href, key, section]) => (
              <Link
                className="inline-flex min-h-11 items-center justify-center border-b-[3px] border-transparent px-1 text-[11px] min-[375px]:px-1.5 font-extrabold text-[#292929] uppercase hover:text-blue aria-[current]:border-[#418dff] aria-[current]:text-[#246cd3] sm:px-2 sm:text-sm lg:px-4 lg:text-base"
                key={href}
                navigation={href === employerLinks.firstJob ? "native" : undefined}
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
