"use client";
import Image from "next/image";
import { whatsapp } from "@/services/questions";
import {
  ArrowUpRight,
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
            <span>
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
            ].map(([href, key]) => (
              <Link
                className="inline-flex items-center border-b-[3px] border-transparent px-1.5 text-[11px] font-extrabold text-[#292929] uppercase hover:text-blue aria-[current]:border-[#418dff] aria-[current]:text-[#246cd3] sm:px-4 sm:text-sm lg:text-base"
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
        <div className="mt-8 grid gap-7 border-t border-white/25 pt-7 text-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
          <section>
            <h2 className="mb-3 text-lg font-bold">Canales de empleo</h2>
            <div className="grid justify-items-start gap-2">
              <a
                className="inline-flex items-center gap-1 hover:underline"
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp de la Oficina de Empleo{" "}
                <ArrowUpRight size={15} aria-hidden />
              </a>
              <a
                className="inline-flex items-center gap-1 hover:underline"
                href="mailto:oficinadeempleo@tresdefebrero.gob.ar"
              >
                Correo de la Oficina de Empleo
              </a>
            </div>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-bold">Oficina de Empleo</h2>
            <address className="not-italic leading-relaxed">
              Juan Bautista Alberdi 4840, tercer piso
              <br />
              Caseros, Tres de Febrero
            </address>
            <p className="mt-2">Lunes a viernes de 9:30 a 13:30.</p>
          </section>
          <Image
            src="/marca-municipal.png"
            width={900}
            height={191}
            alt="Municipalidad de Tres de Febrero"
            className="h-auto w-40 self-start brightness-0 invert"
          />
        </div>
      </div>
      <div className="bg-white text-navy">
        <div
          className={
            pageWidth +
            " flex flex-wrap items-center justify-between gap-3 py-4 text-xs"
          }
        >
          <span>Municipalidad de Tres de Febrero</span>
          <a className="underline underline-offset-4" href="/admin">
            Administración
          </a>
        </div>
      </div>
    </footer>
  );
}
