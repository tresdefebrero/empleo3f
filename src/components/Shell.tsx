"use client";
import { ArrowUpRight } from "lucide-react";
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
export function Footer() {
  return (
    <footer className="print:hidden">
      <div
        className={
          pageWidth +
          " flex flex-wrap items-center gap-5 border-t border-line py-6 text-sm [&_a]:underline [&_a]:underline-offset-4"
        }
      >
        <div className="min-w-48 flex-1">
          <strong className="text-xl text-navy">Empleo 3F</strong>
          <p className="mt-1 text-slate-600">
            Prototipo independiente con búsquedas publicadas por la Oficina de
            Empleo.
          </p>
        </div>
        <a
          className="inline-flex items-center gap-1"
          href="https://linktr.ee/empleo3f"
          target="_blank"
          rel="noreferrer"
        >
          Canal oficial <ArrowUpRight size={15} />
        </a>
        <a href="/admin">Administración</a>
      </div>
    </footer>
  );
}
