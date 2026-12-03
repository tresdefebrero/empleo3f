import Image from "next/image";
import { Download } from "lucide-react";
import { cvExamples } from "@/lib/cv-examples";
import { focus } from "@/components/municipal-styles";

import { HelpArt } from "../HelpArt";

const sections = [
  {
    art: "search",
    title: "Elegí el puesto y presentate",
    text: "Leé el aviso y subrayá dos tareas que ya sepas hacer. Debajo de tu nombre, escribí el puesto que buscás y dos líneas que expliquen por qué podrías hacerlo. Sumá tu localidad, un teléfono y un correo que revises.",
    example:
      "Ayudante de cocina. Preparé viandas para un comedor barrial y tengo práctica en el lavado, corte y porcionado de verduras.",
  },
  {
    art: "offer",
    title: "Describí tus experiencias con acciones",
    text: "Empezá por la más reciente. Para cada experiencia, anotá el rol, el lugar y el período. Después escribí dos o tres tareas. También cuentan las changas, los trabajos familiares, las prácticas y el voluntariado.",
    example:
      "En lugar de «hacía de todo en el almacén», probá con «recibía los pedidos, comparaba la mercadería con el remito y acomodaba los productos por fecha de vencimiento».",
  },
  {
    art: "skill",
    title: "Sumá estudios, cursos y herramientas",
    text: "Indicá qué estudiaste, en qué institución y si completaste la formación, sigue en curso o la interrumpiste. Elegí conocimientos que sirvan para el aviso y contá dónde los usaste.",
    example:
      "Si buscás tu primer empleo, podés escribir «usé una planilla para registrar ventas en la feria de la escuela» y explicar esa tarea en la entrevista.",
  },
  {
    art: "cv",
    title: "Revisá tu CV y guardalo en PDF",
    text: "Usá títulos claros y una letra que puedas leer desde el celular. Si recién empezás, una página suele alcanzar. Revisá los datos de contacto y abrí el PDF antes de enviarlo para comprobar que se vean todas las secciones.",
    example:
      "Usá un nombre fácil de reconocer, como Carla_Apellido_CV.pdf. Para postularte en este portal, el archivo puede pesar hasta 4 MB.",
  },
] as const;

const previewColors = [
  "bg-rose-100", "bg-amber-100", "bg-sky-100", "bg-emerald-100",
];

export function CvWorkbook() {
  return (
    <div className="mb-12 grid items-start gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <section
        id="contenido-cv"
        aria-labelledby="contenido-cv-title"
        className="scroll-mt-6"
      >
        <h2
          id="contenido-cv-title"
          className="text-3xl font-semibold tracking-tight"
        >
          Qué incluir en tu CV
        </h2>
        <p className="mt-3 leading-relaxed">
          Abrí un documento en blanco y armá estas cuatro partes. Elegí la
          experiencia más útil para la persona que va a leer tu postulación.
        </p>
        <ol className="mt-4 divide-y divide-line">
          {sections.map(({ title, text, example, art }, i) => (
            <li key={title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)]">
              <HelpArt kind={art} className="mt-1 w-full" />
              <div>
                <h3 className="flex items-baseline gap-3 text-lg font-bold">
                  <span aria-hidden className="text-blue">{i + 1}.</span>
                  {title}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-700">{text}</p>
                <p className="mt-2 border-l-[3px] border-aqua pl-3 text-sm leading-relaxed text-slate-700">
                  {example}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby="cv-ejemplos"
        className="min-w-0 bg-mint p-4 sm:p-6"
      >
        <h2 id="cv-ejemplos" className="text-2xl font-semibold tracking-tight">
          Cuatro ejemplos para descargar
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          Son CV ficticios para practicar. Abrí el
          modelo que más se parezca al trabajo que buscás y fijate qué tareas
          destaca.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {cvExamples.map(({ name, role, summary, href }, index) => (
            <a
              href={href}
              download
              key={href}
              aria-label={`Descargar CV de ${name}, ${role} (PDF)`}
              className={`group flex min-w-0 flex-col overflow-hidden border border-line bg-white shadow-sm hover:shadow-md motion-safe:transition-[box-shadow,transform] motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 ${focus}`}
            >
              <div
                className={`h-28 overflow-hidden border-b border-line px-6 pt-3 sm:h-32 ${previewColors[index % previewColors.length]}`}
                aria-hidden
              >
                <Image
                  src={href.replace(/\.pdf$/, ".webp")}
                  alt=""
                  width={360}
                  height={500}
                  unoptimized
                  className="mx-auto block h-auto w-full max-w-52 origin-top shadow-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-sm font-medium text-blue">{name}</span>
                  <h3 className="mt-1 text-lg font-bold leading-tight">{role}</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-slate-700">
                  {summary}
                </p>
                <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-navy group-hover:underline">
                  <Download size={16} aria-hidden />
                  Descargar PDF
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
