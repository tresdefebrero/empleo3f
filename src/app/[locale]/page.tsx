import Image from "next/image";
import { MapPin, Bell, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { whatsapp } from "@/services/questions";
import { Link } from "@/i18n/navigation";
import { pageWidth } from "@/components/ui/layout";
import { JobDirectory } from "@/components/JobDirectory";
export const dynamic = "force-dynamic";
export default async function Home() {
  const t = await getTranslations("home");
  return (
    <main>
      <div className="bg-white text-navy">
        <div
          className={
            pageWidth +
            " grid items-stretch gap-5 py-7 sm:grid-cols-[1.06fr_1fr] sm:gap-6"
          }
        >
          <div className="sm:py-2">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold sm:mb-5">
              <MapPin size={16} /> Tres de Febrero, Buenos Aires
            </p>
            <h1 className="max-w-[10em] text-balance text-[clamp(2.6rem,4.5vw,4.5rem)] leading-[1.04] font-semibold tracking-tight">
              {t("headline")}
            </h1>
            <p className="my-3 max-w-[48ch] text-base sm:my-4 sm:text-lg">
              {t("intro")}
            </p>
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
              href="/alertas"
            >
              <Bell size={16} /> Recibir alertas de empleo{" "}
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <figure className="relative min-h-40 overflow-hidden rounded-sm bg-navy sm:min-h-56">
            <Image
              alt="Dos personas trabajando en un taller metalúrgico"
              src="/equipo.webp"
              className="object-cover object-[center_45%]"
              fill
              sizes="(max-width: 700px) 100vw, 46vw"
              priority
            />
          </figure>
        </div>
      </div>
      <JobDirectory />
      <aside
        className={
          pageWidth +
          " my-7 items-center justify-between gap-7 rounded bg-mint p-5 sm:flex sm:p-7"
        }
      >
        <div>
          <h2 className="mb-2 text-2xl font-semibold text-navy">
            Oficina de Empleo
          </h2>
          <p className="max-w-[70ch] text-sm">
            Si ninguna búsqueda se ajusta a tu perfil, podés consultar por
            WhatsApp o acercarte a Juan Bautista Alberdi 4840, tercer piso,
            Caseros. Atención de lunes a viernes de 9:30 a 13:30.
          </p>
        </div>
        <a
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap text-navy underline underline-offset-4 sm:mt-0"
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
        >
          Consultar por WhatsApp <ArrowUpRight size={16} />
        </a>
      </aside>
    </main>
  );
}
