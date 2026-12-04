"use client";
import type { OfferIndexSection as Section } from "@/types/offers/listing";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { useOfferSectionIndex } from "@/hooks/offers/useOfferSectionIndex";
import { useTranslations } from "next-intl";

export function SectionIndex({ sections }: { sections: Section[] }) {
  const t = useTranslations("offer");
  const { active, navigate } = useOfferSectionIndex(sections);
  if (!sections.length) return null;
  return (
    <nav
      aria-label={t("sections")}
      className="order-2 min-w-0 self-start md:order-none md:col-span-2 lg:sticky lg:top-[4.5rem] lg:col-span-1 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto print:hidden"
    >
      <Heading as="h2" variant="label" className="mb-2">{t("sectionIndexTitle")}</Heading>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 lg:grid lg:gap-1">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <Link navigation="native"
              href={"#" + encodeURIComponent(id)}
              onClick={(event) => navigate(event, id)}
              aria-current={active === id ? "location" : undefined}
              className={
                "block border-l-[3px] px-2.5 py-2 text-sm leading-snug wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 " +
                (active === id
                  ? "border-teal-700 font-semibold text-navy"
                  : "border-transparent text-slate-700")
              }
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
