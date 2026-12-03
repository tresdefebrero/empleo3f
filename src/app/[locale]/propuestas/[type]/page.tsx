import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Building2, Lightbulb } from "lucide-react";
import { pageWidth } from "@/components/ui/layout";
import { ProposalForm } from "./proposal-form";

const pages = {
  empleo: {
    title: "Proponé una oferta de empleo",
    intro:
      "Si tu organización busca incorporar personal en Tres de Febrero, contanos qué puesto necesita cubrir y en qué condiciones.",
    checks: [
      "Que la organización y la persona responsable de la búsqueda estén identificadas.",
      "Que el puesto, las tareas, el lugar de trabajo y la modalidad estén claros.",
      "Que los requisitos tengan relación con las tareas del puesto.",
    ],
    icon: Building2,
  },
  habilidad: {
    title: "Ofrecé tu habilidad",
    intro:
      "Acercá un oficio, un servicio o un taller que puedas ofrecer en Tres de Febrero. Contanos a quién puede ayudar y cuándo estás disponible.",
    checks: [
      "Que la propuesta explique qué ofrecés y a quién está dirigida.",
      "Que la modalidad y la disponibilidad permitan coordinar la actividad.",
      "Que se pueda contactar a la persona que ofrece la actividad.",
    ],
    icon: Lightbulb,
  },
};

type Params = Promise<{ locale: string; type: string }>;
function getType(type: string) {
  if (type === "empleo" || type === "habilidad") return type;
  notFound();
}
export async function generateMetadata({ params }: { params: Params }) {
  const type = getType((await params).type);
  return sectionMetadata(`/propuestas/${type}`);
}
export default async function ProposalPage({ params }: { params: Params }) {
  const { type: requested, locale } = await params;
  if (locale !== "es") notFound();
  const type = getType(requested);
  const { title, intro, checks, icon: Icon } = pages[type];
  return (
    <main className="min-h-[70vh] bg-paper pb-12 text-ink">
      <header className="bg-mint py-7 text-navy sm:py-10">
        <div className={pageWidth}>
          <PublicBreadcrumbs
            items={[{ name: title, path: "/propuestas/" + type }]}
          />
          <PageSchema path={"/propuestas/" + type} name={title} />
          <h1 className="mt-5 max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed">{intro}</p>
        </div>
      </header>
      <div
        className={
          pageWidth +
          " mt-6 grid items-start gap-6 lg:mt-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        }
      >
        {type === "habilidad" && (
          <aside className="rounded-lg border border-line bg-white p-5 lg:col-start-2 lg:row-start-1">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
              <Icon aria-hidden size={20} />
              Qué revisa el equipo
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-sm leading-relaxed">
              Cuando confirmes tu correo, el equipo revisará la propuesta de
              forma privada y podrá contactarte si necesita más información.
              Para avanzar, la propuesta necesita la aprobación del municipio.
            </p>
          </aside>
        )}
        <ProposalForm key={type} type={type} />
      </div>
    </main>
  );
}
