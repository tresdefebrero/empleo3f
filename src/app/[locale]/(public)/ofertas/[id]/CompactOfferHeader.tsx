"use client";
import type { CompactOfferHeaderProps as Props } from "@/types/offers/listing";
import type { Job } from "@/types/offers/offer";
import { publicApplicationPath } from "@/lib/offers/public-paths";
import { offersHref } from "@/constants/home-sections";
import { StatusLabel } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { useTranslations } from "next-intl";

import { useEffect, useState } from "react";

import { ArrowLeft } from "@/assets/icons";
import { PageContainer } from "@/components/ui/PageContainer";

export function CompactOfferHeader({ id, title, status }: Props) {
  const t = useTranslations("offer");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("cabecera-oferta");
    if (!hero) return;
    // A hero below the viewport is also nonintersecting when opening the top of the page.
    const sync = () => setVisible(hero.getBoundingClientRect().bottom <= 0);
    sync();
    const observer = new IntersectionObserver(sync);
    observer.observe(hero);
    window.addEventListener("pageshow", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("pageshow", sync);
    };
  }, [id]);
  if (!visible) return null;
  return (
    <nav
      aria-label={t("actions")}
      className="fixed inset-x-0 top-0 z-40 h-14 border-b border-line bg-white text-navy shadow-sm motion-safe:animate-portal-enter print:hidden"
    >
      <PageContainer className="flex h-full min-w-0 items-center gap-2 sm:gap-3">
        <Link
          href={offersHref}
          aria-label={t("backToOffers")}
          className="-ml-1 inline-flex h-11 shrink-0 items-center justify-center gap-1 rounded px-2 text-sm font-semibold hover:bg-mint focus-visible:outline-2"
        >
          <ArrowLeft size={18} aria-hidden />
          <span className="hidden sm:inline">{t("back")}</span>
        </Link>
        <span
          className="min-w-0 grow truncate border-l border-line pl-2 text-sm font-semibold sm:pl-4 sm:text-base"
          title={title}
        >
          {title}
        </span>
        {status === "open" ? (
          <Link
            href={publicApplicationPath({ id, title })}
            aria-label={t("applyFor", { title })}
            className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-navy px-3.5 text-sm font-semibold text-white hover:bg-blue sm:px-5"
          >
            {t("apply")}
          </Link>
        ) : (
          <StatusLabel variant="neutral">
            {t(status === "closed" ? "closedShort" : "unverified")}
          </StatusLabel>
        )}
      </PageContainer>
    </nav>
  );
}
