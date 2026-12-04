import { eq } from "drizzle-orm";
import {
  demoEmailDomain,
  demoOfferIdPrefix,
  demoProposalIdPrefix,
} from "@/constants/demo";
import { sectorNames } from "@/constants/job-sectors";
import {
  quickRequirements,
  screeningQuestions,
  timeSlots,
  workSchedules,
} from "@/constants/proposals";
import { dayMs } from "@/constants/time";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import { proposals } from "@/database/schema/proposals/proposal";
import { subscriberPreferences } from "@/database/schema/subscriptions/preferences";
import { subscribers } from "@/database/schema/subscriptions/subscriber";
import { transaction } from "@/database/transaction";
import { jobSchema } from "@/schemas/offers/input";
import { proposalSchema } from "@/schemas/proposals/submission";
import { auditMutation } from "@/services/audit/admin-audit";
import type { Database } from "@/types/database/connection";
import { formatSqliteTimestamp, parseStoredTimestamp } from "@/utils/date/sqlite";

const sectors = [
  [
    "Operario de producción",
    "Controlar piezas y registrar los resultados de producción.",
    "Armado de productos en serie",
  ],
  [
    "Técnico de mantenimiento",
    "Revisar equipos y realizar mantenimiento preventivo.",
    "Mantenimiento de máquinas",
  ],
  [
    "Auxiliar de depósito",
    "Preparar pedidos y realizar el control de inventario.",
    "Organización de depósitos",
  ],
  [
    "Vendedor de salón",
    "Asesorar a clientes y gestionar ventas en mostrador.",
    "Atención al cliente",
  ],
  [
    "Asistente administrativo",
    "Cargar comprobantes y coordinar agendas de atención.",
    "Planillas para administración",
  ],
  [
    "Ayudante de cocina",
    "Preparar ingredientes y mantener el orden de la cocina.",
    "Cocina para eventos",
  ],
  [
    "Cuidador domiciliario",
    "Acompañar a personas mayores en las actividades cotidianas.",
    "Acompañamiento de personas mayores",
  ],
  [
    "Electricista de obra",
    "Instalar circuitos y revisar conexiones de baja tensión.",
    "Electricidad domiciliaria",
  ],
  [
    "Chofer de reparto",
    "Distribuir mercadería y organizar rutas de entrega.",
    "Planificación de rutas",
  ],
  [
    "Operador de impresión",
    "Preparar materiales y controlar la calidad de cada tirada.",
    "Impresión y encuadernación",
  ],
] as const;
const locations = [
  "Caseros",
  "Ciudadela",
  "Santos Lugares",
  "Villa Bosch",
  "Martín Coronado",
  "Pablo Podestá",
  "Loma Hermosa",
  "Ciudad Jardín",
] as const;
const firstNames = [
  "Ana",
  "Carlos",
  "Elena",
  "Daniel",
  "Julieta",
  "Mateo",
  "Paula",
  "Santiago",
  "Belén",
  "Tomás",
];
const surnames = [
  "Acosta",
  "Luna",
  "Suárez",
  "Méndez",
  "Ríos",
  "Medina",
  "Páez",
  "Correa",
  "Vega",
  "Molina",
];
const fields = [
  {
    label: "Experiencia en el puesto",
    type: "select",
    required: true,
    options: ["Sin experiencia", "Hasta un año", "Más de un año"],
  },
  { label: "CV en PDF", type: "file", required: true },
];

// Small, valid, downloadable PDF. Object offsets are byte counts because all text is ASCII.
export function sampleCv(demo: boolean) {
  const heading = demo ? "DEMO - Curriculum ficticio" : "Curriculum de prueba";
  const text = `BT /F1 14 Tf 48 730 Td (${heading} - datos sinteticos) Tj ET\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${text.length} >>\nstream\n${text}endstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const start = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1))
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  return Buffer.from(
    pdf +
      `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`,
  );
}
const serial = (n: number) => String(n + 1).padStart(3, "0");
const sampleName = (i: number) =>
  firstNames[i % 10] + " " + surnames[Math.floor(i / 10) % 10];
const samplePhone = (i: number) => "0000000" + serial(i);

function seedSubscriptions(database: Database, now: number) {
  let count = 0;
  for (let i = 0; i < 12; i++) {
    const state = i % 4;
    const verified = state !== 0;
    const awaiting = state === 0 || state === 3;
    const subscriber = database
      .insert(subscribers)
      .values({
        email: `demo-suscripcion-${serial(i)}@${demoEmailDomain}`,
        verified: Number(verified),
        // A non-null marker lets the panel display pending status without issuing a token.
        confirmation: awaiting ? "demo" : null,
        requested_at: now - (((i * 31) % 49) + 1) * dayMs,
        unsubscribe: "",
        // Older workers also skip these fixtures if the demo release is rolled back.
        after_publication: Number.MAX_SAFE_INTEGER,
      })
      .onConflictDoNothing({ target: subscribers.email })
      .returning({ id: subscribers.id })
      .get();
    if (!subscriber) continue;
    database
      .insert(subscriberPreferences)
      .values({
        subscriber: subscriber.id,
        active: JSON.stringify(
          verified && state !== 1 ? [sectorNames[i % sectorNames.length]] : [],
        ),
        pending: JSON.stringify(
          awaiting ? [sectorNames[(i + 1) % sectorNames.length]] : [],
        ),
      })
      .run();
    count++;
  }
  return count;
}

export function seedFixtures(database: Database, mode: "local" | "demo", now = Date.now()) {
  const demo = mode === "demo";
  const source = demo
    ? "DEMO · Empresa ficticia"
    : "Empresa simulada · Datos sintéticos";
  const jobPrefix = demo ? demoOfferIdPrefix : "demo-local-oferta-";
  const applicationPrefix = demo ? "demo-postulacion-" : "demo-local-postulacion-";
  const domain = demo ? demoEmailDomain : "example.invalid";
  const nameSuffix = demo ? " · DEMO" : " (simulado)";
  const jobIntro = demo
    ? "DEMO. Oferta ficticia para recorrer el portal."
    : "Datos sintéticos para pruebas locales.";
  const proposalIntro = demo ? "DEMO. Propuesta ficticia." : "Propuesta sintética de prueba.";
  const reviewNote = demo ? "Revisión de muestra DEMO." : "Revisión simulada.";
  const proposalIdPrefix = demo ? demoProposalIdPrefix : "de303f00-0000-4000-8000-";
  const jobCount = demo ? 20 : 100;
  const jobAgeRange = demo ? 45 : 170;
  const jobId = (i: number) => jobPrefix + serial(i);
  const sampleEmail = (i: number) => `perfil-${serial(i)}@${domain}`;
  const jobCreated = (i: number) =>
    now - (((i * 47) % jobAgeRange) + 2) * dayMs - i * 97_000;

  function insertFixtures() {
    const counts = { ofertas: 0, postulaciones: 0, propuestas: 0, suscripciones: 0 };
    // Direct inserts keep the sample catalog out of the publication and mail queues.
    for (let i = 0; i < jobCount; i++) {
      const [role, task] = sectors[i % sectors.length];
      const location =
        locations[Math.floor(i / 10 + (i % 10)) % locations.length];
      const ageBand = (i * 13) % 100;
      const status =
        ageBand < 71 ? "open" : ageBand < 91 ? "closed" : "unverified";
      const publication =
        demo && i % 7 === 1 ? "draft" : demo && i % 7 === 2 ? "archived" : "published";
      const shift = workSchedules[i % 5 === 0 ? 1 : 0];
      const job = jobSchema.parse({
        title: demo ? role + nameSuffix : role,
        location,
        source,
        status,
        fields,
        description: `${jobIntro}\n${task}\nJornada: ${shift}.\nModalidad: Presencial.\nRequisitos: ${quickRequirements[i % quickRequirements.length]}.`,
      });
      counts.ofertas += Number(
        database
          .insert(jobs)
          .values({
            id: jobId(i),
            title: job.title,
            description: job.description,
            location,
            source,
            status,
            publication,
            fields: JSON.stringify(fields),
            created_at: formatSqliteTimestamp(jobCreated(i)),
          })
          .onConflictDoNothing({ target: jobs.id })
          .run().changes,
      );
    }
    const cv = sampleCv(demo);
    for (let i = 0; i < (demo ? 32 : 100); i++) {
      // Concentrate a share of applications on popular roles, leaving some jobs without responses.
      const jobIndex = i % 3 === 0 ? i % 10 : (i * 17) % (demo ? jobCount : 89);
      const id = jobId(jobIndex);
      const record = database
        .select({
          title: jobs.title,
          source: jobs.source,
          created_at: jobs.created_at,
        })
        .from(jobs)
        .where(eq(jobs.id, id))
        .get();
      if (!record || record.source !== source)
        throw new Error("Una referencia sintética coincide con otra oferta.");
      const created = parseStoredTimestamp(record.created_at)?.getTime();
      if (created === undefined)
        throw new Error("La oferta sintética tiene una fecha de creación inválida.");
      const applied =
        created + (now - created) * (0.05 + ((i * 23) % 90) / 100);
      const answer = {
        label: fields[0].label,
        answer: fields[0].options![i % 3],
      };
      counts.postulaciones += Number(
        database
          .insert(applications)
          .values({
            id: applicationPrefix + serial(i),
            job_id: id,
            job_key: id,
            job_title: String(record.title),
            name: sampleName(i) + nameSuffix,
            email: sampleEmail(i),
            phone: samplePhone(i),
            answers: JSON.stringify([answer]),
            cv,
            created_at: formatSqliteTimestamp(applied),
            reviewed_at:
              i % 5 < 3
                ? formatSqliteTimestamp(Math.min(now, applied + ((i % 4) + 1) * dayMs))
                : null,
            dismissed_at:
              demo && i % 10 === 0
                ? formatSqliteTimestamp(Math.min(now, applied + 5 * dayMs))
                : null,
          })
          .onConflictDoNothing()
          .run().changes,
      );
    }
    for (let i = 0; i < (demo ? 18 : 100); i++) {
      const kind = (i * 7) % 100 < 62 ? "empleo" : "habilidad";
      const [role, task, skill] = sectors[i % sectors.length];
      const id = proposalIdPrefix + String(i + 1).padStart(12, "0");
      const common = {
        requestId: id,
        title: (kind === "empleo" ? role : skill) + nameSuffix,
        description: proposalIntro + " " + task,
        contactName: sampleName((i + 31) % 100) + nameSuffix,
        contactPhone: samplePhone(i),
        contactEmail: sampleEmail(i),
        organization: source,
        location: locations[(i * 3) % locations.length],
        modality: "Presencial",
      };
      const proposal = proposalSchema.parse(
        kind === "empleo"
          ? {
              ...common,
              type: kind,
              quickRequirements: [
                quickRequirements[i % quickRequirements.length],
              ],
              screeningQuestions: [
                screeningQuestions[i % screeningQuestions.length],
              ],
              cudOutreach: i % 6 === 0,
              offersAdjustments: i % 4 === 0,
            }
          : {
              ...common,
              type: kind,
              audience: "Personas interesadas en capacitación laboral.",
              workSchedule: workSchedules[i % 2],
              timeSlots: [timeSlots[i % 3]],
            },
      );
      const created = now - (((i * 43) % 150) + 1) * dayMs;
      const state = (i * 17) % 100;
      const status =
        state < 40 ? "pending" : state < 86 ? "approved" : "rejected";
      const reviewed =
        status === "pending"
          ? null
          : formatSqliteTimestamp(Math.min(now, created + ((i % 7) + 1) * dayMs));
      counts.propuestas += Number(
        database
          .insert(proposals)
          .values({
            id,
            kind,
            title: common.title,
            payload: JSON.stringify(proposal),
            status,
            review_note: reviewed ? reviewNote : "",
            reviewed_at: reviewed,
            created_at: formatSqliteTimestamp(created),
          })
          .onConflictDoNothing({ target: proposals.id })
          .run().changes,
      );
    }
    if (demo) counts.suscripciones = seedSubscriptions(database, now);
    return counts;
  }

  return demo
    ? auditMutation(database, "DEMO", "demo.seed", insertFixtures)
    : transaction(database, insertFixtures);
}
