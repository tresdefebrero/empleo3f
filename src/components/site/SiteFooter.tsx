import { arrowForward } from "@/assets/animations/svg-motion";
import {
  ArrowRight, Bell, BriefcaseBusiness, Mail, MapPin, MessageCircle, Navigation, Phone,
} from "@/assets/icons";
import { Link } from "@/components/ui/Link";
import { PageContainer } from "@/components/ui/PageContainer";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { alertsHref, offersHref } from "@/constants/home-sections";
import { employmentLinkGroups } from "@/constants/navigation/employment";
import { officeDirections, officeEmail, whatsapp } from "@/constants/office";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

const footerLinks = [
  {
    key: "jobs",
    href: offersHref,
    icon: BriefcaseBusiness,
    stripe: "border-l-[#58b8b3]",
  },
  {
    key: "alerts",
    href: alertsHref,
    icon: Bell,
    stripe: "border-l-[#e9ad45]",
  },
  {
    key: "assistant",
    href: "/asistente",
    icon: MessageCircle,
    stripe: "border-l-[#ae91cb]",
  },
];

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer className="bg-[#292b2d] text-white print:hidden">
      <PageContainer className="py-9 sm:py-12">
        <nav
          aria-label={t("services")}
          className="grid gap-3 sm:grid-cols-3 sm:gap-5"
        >
          {footerLinks.map(({ key, href, icon: Icon, stripe }) => (
            <Link
              key={href}
              href={href}
              className={
                stripe +
                " group flex min-h-20 items-center gap-3 border-l-[7px] bg-white px-4 py-4 text-base font-bold text-navy hover:bg-paper lg:px-6"
              }
            >
              <Icon size={22} aria-hidden /> {t(`links.${key}`)}
              <ArrowRight
                className={"ml-auto shrink-0 " + arrowForward}
                size={18}
                aria-hidden
              />
            </Link>
          ))}
        </nav>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {employmentLinkGroups.map(({ title, links }) => (
            <nav key={title} aria-labelledby={`footer-${title}`}>
              <Heading as="h2" id={`footer-${title}`} variant="small" weight="bold">
                {t(`directory.${title}`)}
              </Heading>
              <ul className="mt-2 grid gap-1 text-sm">
                {links.map(([key, href]) => (
                  <li key={key}>
                    <Link href={href} navigation={href.startsWith("https:") ? "native" : undefined}
                      className="inline-block py-1 underline underline-offset-4 hover:text-mint">
                      {t(`directory.${key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 grid items-start gap-8 border-t border-white/25 pt-7 text-sm md:grid-cols-[minmax(13rem,1fr)_minmax(0,2fr)]">
          <div>
            <Link
              navigation="native"
              href="https://www.tresdefebrero.gov.ar/"
              aria-label={t("municipalSite")}
              className="inline-block w-fit"
            >
              <Image
                src="/logo-3f-pie.png"
                width={141}
                height={132}
                alt={t("municipality")}
                className="h-auto w-20 sm:w-24 lg:w-28"
              />
            </Link>
            <div
              aria-hidden="true"
              className="my-5 h-px w-full max-w-64 bg-white"
            />
            <Heading as="h2" variant="small" weight="bold" className="mb-3">
              {t("channels")}
            </Heading>
            <div className="flex gap-3">
              <Link
                navigation="native"
                variant="contactIcon"
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label={t("whatsapp")}
                title={t("whatsapp")}
              >
                <span className="relative inline-grid place-items-center">
                  <MessageCircle size={28} strokeWidth={1.7} aria-hidden />
                  <Phone
                    className="absolute"
                    size={13}
                    fill="currentColor"
                    aria-hidden
                  />
                </span>
              </Link>
              <Link
                navigation="native"
                variant="contactIcon"
                href={"mailto:" + officeEmail}
                aria-label={t("email")}
                title={t("email")}
              >
                <Mail size={24} aria-hidden />
              </Link>
            </div>
          </div>
          <section
            aria-label={t("location")}
            className="min-w-0 overflow-hidden rounded-md bg-white text-navy"
          >
            <div className="relative h-52 overflow-hidden border-b border-line bg-mint sm:h-56">
              <Image
                src="/mapa-oficina-caseros-ilustrado.webp"
                alt={t("mapAlt")}
                fill
                sizes="(max-width: 767px) 100vw, (min-width: 1240px) 780px, 65vw"
                className="object-cover"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 flex w-max -translate-x-1/2 -translate-y-full flex-col items-center"
              >
                <span className="rounded-md bg-navy px-2.5 py-1.5 text-xs font-bold text-white shadow-md">
                  {t("office")}
                </span>
                <MapPin
                  size={34}
                  strokeWidth={2}
                  fill="#ffcb62"
                  className="-mb-0.5 text-navy drop-shadow-[0_2px_1px_#1939604d]"
                />
              </span>
              <Link
                navigation="native"
                href="https://www.openstreetmap.org/copyright"
                className="absolute right-1.5 bottom-1.5 rounded-sm bg-white/95 px-1.5 py-0.5 text-[0.65rem] text-navy underline underline-offset-2"
              >
                © OpenStreetMap contributors
              </Link>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
              <div>
                <Heading as="h2" variant="small" weight="bold" className="mb-1">
                  {t("office")}
                </Heading>
                <address className="not-italic leading-relaxed">
                  {t("address")}
                  <br />
                  {t("town")}
                </address>
                <Paragraph variant="caption" className="mt-1">{t("hours")}</Paragraph>
              </div>
              <Link
                navigation="native"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2 font-semibold text-white hover:bg-blue"
                href={officeDirections}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation size={16} aria-hidden />
                {t("directions")}
              </Link>
            </div>
          </section>
        </div>
      </PageContainer>
      <div className="bg-white text-navy">
        <PageContainer className="flex flex-wrap items-center justify-between gap-3 pt-4 pb-20 text-xs sm:py-4 sm:pr-16">
          <span>
            {t.rich("hostedBy", {
              link: (name) => (
                <Link
                  navigation="native"
                  className="underline underline-offset-4"
                  href="https://vacainteligente.com"
                >
                  {name}
                </Link>
              ),
            })}
          </span>
          <Link
            navigation="native"
            className="underline underline-offset-4"
            href="/admin"
          >
            {t("admin")}
          </Link>
        </PageContainer>
      </div>
    </footer>
  );
}
