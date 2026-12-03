"use client";
import Image from "next/image";
import { whatsapp } from "@/services/questions";
import {
  Mail,
  Phone,
  Navigation,
  MapPin,
  ArrowRight,
  BriefcaseBusiness,
  Bell,
  MessageCircle,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { pageWidth } from "@/components/ui/layout";
export function Header() {
  const pathname = usePathname(),
    t = useTranslations("nav");
  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:bg-white focus:p-3 print:hidden"
        href="#contenido"
      >
        {t("skip")}
      </a>
      <header className="border-b border-line bg-white print:hidden">
        <div
          className={
            pageWidth + " flex h-16 items-center justify-between sm:h-20"
          }
        >
          <Link
            href="/"
            className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-navy sm:gap-3 sm:text-2xl"
            aria-label="Empleo 3F, inicio"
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
            aria-label="Principal"
            className="flex items-center self-stretch"
          >
            {[
              ["/", "home"],
              ["/ofertas", "jobs"],
              ["/alertas", "alerts"],
              ["/ayuda", "help"],
            ].map(([href, key]) => (
              <Link
                className="inline-flex items-center border-b-[3px] border-transparent px-1 text-[11px] min-[375px]:px-1.5 font-extrabold text-[#292929] uppercase hover:text-blue aria-[current]:border-[#418dff] aria-[current]:text-[#246cd3] sm:px-4 sm:text-sm lg:text-base"
                key={href}
                href={href}
                aria-current={
                  href === pathname
                    ? "page"
                    : href !== "/" && pathname.startsWith(href + "/")
                      ? "location"
                      : undefined
                }
              >
                {t(key)}
              </Link>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
const footerLinks = [
  {
    text: "Buscar trabajo",
    href: "/ofertas",
    icon: BriefcaseBusiness,
    stripe: "border-l-[#58b8b3]",
  },
  {
    text: "Alertas de empleo",
    href: "/alertas",
    icon: Bell,
    stripe: "border-l-[#e9ad45]",
  },
  {
    text: "Asistente de empleo",
    href: "/asistente",
    icon: MessageCircle,
    stripe: "border-l-[#ae91cb]",
  },
];

const officeAddress =
  "Juan Bautista Alberdi 4840, Caseros, Buenos Aires, Argentina";
const directions =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(officeAddress);
const contactButton =
  "inline-flex size-12 items-center justify-center rounded-full border border-white/60 text-white transition-colors hover:bg-white hover:text-navy focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4";

export function Footer() {
  return (
    <footer className="bg-[#292b2d] text-white print:hidden">
      <div className={pageWidth + " py-9 sm:py-12"}>
        <nav
          aria-label="Servicios de empleo"
          className="grid gap-3 sm:grid-cols-3 sm:gap-5"
        >
          {footerLinks.map(({ text, href, icon: Icon, stripe }) => (
            <Link
              key={href}
              href={href}
              className={
                stripe +
                " group flex min-h-20 items-center gap-3 border-l-[7px] bg-white px-4 py-4 text-base font-bold text-navy hover:bg-paper lg:px-6"
              }
            >
              <Icon size={22} aria-hidden /> {text}
              <ArrowRight
                className="ml-auto shrink-0 transition-transform group-hover:translate-x-1"
                size={18}
                aria-hidden
              />
            </Link>
          ))}
        </nav>
        <div className="mt-8 grid items-start gap-8 border-t border-white/25 pt-7 text-sm md:grid-cols-[minmax(13rem,1fr)_minmax(0,2fr)]">
          <div>
            <a
              href="https://www.tresdefebrero.gov.ar/"
              aria-label="Municipalidad de Tres de Febrero, sitio oficial"
              className="inline-block w-fit"
            >
              <Image
                src="/logo-3f-pie.png"
                width={141}
                height={132}
                alt="Municipalidad de Tres de Febrero"
                className="h-auto w-20 sm:w-24 lg:w-28"
              />
            </a>
            <div
              aria-hidden="true"
              className="my-5 h-px w-full max-w-64 bg-white"
            />
            <h2 className="mb-3 text-lg font-bold">Canales de empleo</h2>
            <div className="flex gap-3">
              <a
                className={contactButton}
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp de la Oficina de Empleo"
                title="WhatsApp de la Oficina de Empleo"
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
              </a>
              <a
                className={contactButton}
                href="mailto:oficinadeempleo@tresdefebrero.gob.ar"
                aria-label="Enviar correo a la Oficina de Empleo"
                title="Enviar correo a la Oficina de Empleo"
              >
                <Mail size={24} aria-hidden />
              </a>
            </div>
          </div>
          <section
            aria-label="Ubicación de la Oficina de Empleo"
            className="min-w-0 overflow-hidden rounded-md bg-white text-navy"
          >
            <div className="relative h-52 overflow-hidden border-b border-line bg-mint sm:h-56">
              <Image
                src="/mapa-oficina-caseros-ilustrado.webp"
                alt="Plano de Caseros. La Oficina de Empleo está sobre Juan Bautista Alberdi, al norte de la estación Caseros."
                fill
                sizes="(max-width: 767px) 100vw, (min-width: 1240px) 780px, 65vw"
                className="object-cover"
              />
              <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 flex w-max -translate-x-1/2 -translate-y-full flex-col items-center">
                <span className="rounded-md bg-navy px-2.5 py-1.5 text-xs font-bold text-white shadow-md">
                  Oficina de Empleo
                </span>
                <MapPin
                  size={34}
                  strokeWidth={2}
                  fill="#ffcb62"
                  className="-mb-0.5 text-navy drop-shadow-[0_2px_1px_#1939604d]"
                />
              </span>
              <a
                href="https://www.openstreetmap.org/copyright"
                className="absolute right-1.5 bottom-1.5 rounded-sm bg-white/95 px-1.5 py-0.5 text-[0.65rem] text-navy underline underline-offset-2"
              >
                © OpenStreetMap contributors
              </a>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
              <div>
                <h2 className="mb-1 text-lg font-bold">Oficina de Empleo</h2>
                <address className="not-italic leading-relaxed">
                  Juan Bautista Alberdi 4840, tercer piso
                  <br />
                  Caseros, Tres de Febrero
                </address>
                <p className="mt-1 text-xs">Lunes a viernes de 9:30 a 13:30.</p>
              </div>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2 font-semibold text-white hover:bg-blue"
                href={directions}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation size={16} aria-hidden />
                Cómo llegar
              </a>
            </div>
          </section>
        </div>
      </div>
      <div className="bg-white text-navy">
        <div
          className={
            pageWidth +
            " flex flex-wrap items-center justify-between gap-3 pt-4 pb-20 text-xs sm:py-4 sm:pr-16"
          }
        >
          <span>Portal de empleo alojado por Vaca Inteligente</span>
          <a className="underline underline-offset-4" href="/admin">
            Administración
          </a>
        </div>
      </div>
    </footer>
  );
}
