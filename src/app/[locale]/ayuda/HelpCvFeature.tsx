import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { focus } from "@/components/municipal-styles";
import { HelpArt } from "./HelpArt";

export function HelpCvFeature() {
  return (
    <section
      id="armar-cv"
      aria-labelledby="cv-destacado"
      className="relative isolate grid scroll-mt-6 overflow-hidden rounded-2xl bg-navy text-white sm:grid-cols-[minmax(0,1.6fr)_minmax(10rem,1fr)]"
    >
      <div className="relative z-10 p-6 sm:p-9 lg:p-12">
        <h2
          id="cv-destacado"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Cómo armar tu CV
        </h2>
        <p className="my-4 max-w-lg leading-relaxed">
          Elegí qué experiencias contar, mirá ejemplos y prepará una instrucción
          para adaptar tu currículum al puesto que te interesa.
        </p>
        <Link
          className={
            "inline-flex min-h-11 items-center gap-3 rounded-full bg-white px-5 py-2 font-semibold text-navy hover:bg-mint " +
            focus
          }
          href="/ayuda/cv"
        >
          Ver la guía de CV <ArrowRight aria-hidden size={18} />
        </Link>
      </div>
      <div
        className="pointer-events-none order-first flex h-24 min-w-0 items-center justify-center overflow-hidden bg-mint px-8 py-2 sm:order-last sm:h-auto sm:py-5 [&>svg]:h-full [&>svg]:max-h-44 [&>svg]:w-auto"
        aria-hidden="true"
      >
        <HelpArt kind="cv" />
      </div>
    </section>
  );
}
