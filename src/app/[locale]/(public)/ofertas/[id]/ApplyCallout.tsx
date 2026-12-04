"use client";
import type { ApplyCalloutProps as Props } from "@/types/offers/listing";
import { offersHref } from "@/constants/home-sections";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

import { ArrowRight } from "@/assets/icons";
import { useApplyCalloutPosition } from "@/hooks/offers/useApplyCalloutPosition";

export function ApplyCallout({ id, title, status }: Props) {
  const t = useTranslations("offer");
  const { atBottom, card } = useApplyCalloutPosition(id);

  const open = status === "open";
  return (
    <aside
      ref={card}
      aria-labelledby="accion-oferta"
      className={
        "@container relative z-10 order-4 col-span-full min-w-0 self-start justify-self-stretch rounded-xl md:order-none border border-[#b7d8cb] bg-mint p-5 text-navy print:hidden sm:p-6 " +
        (atBottom
          ? "md:col-span-1 md:col-start-1 md:row-start-3 lg:col-start-2 lg:row-start-2"
          : "md:sticky md:top-[4.5rem] md:col-span-1 md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1")
      }
    >
      <div className="@min-[30rem]:flex @min-[30rem]:items-center @min-[30rem]:justify-between @min-[30rem]:gap-6">
        <div className="min-w-0">
          <Heading
            as="h2"
            id="accion-oferta"
            className="text-xl leading-tight font-semibold tracking-tight"
          >
            {open
              ? t("interested")
              : status === "closed"
                ? t("closed")
                : t("unverified")}
          </Heading>
          <Paragraph variant="supporting" className="mt-2">
            {open
              ? t("applyHint")
              : status === "closed"
                ? t("ended")
                : t("unverifiedHint")}
          </Paragraph>
        </div>
        <Link
          href={
            open
              ? "/ofertas/" + encodeURIComponent(id) + "/postular"
              : offersHref
          }
          aria-label={open ? t("startApplicationFor", { title }) : undefined}
          variant="primary"
          className="mt-4 max-w-full shrink-0 @min-[30rem]:mt-0"
        >
          {open ? t("startApplication") : t("seeOther")}
          <ArrowRight size={16} className="shrink-0" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
