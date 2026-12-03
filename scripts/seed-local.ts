import { realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { db, transaction } from "../src/lib/db";
import { jobSchema } from "../src/lib/job-model";
import { proposalSchema } from "../src/lib/proposals";
import {
  quickRequirements,
  screeningQuestions,
} from "../src/lib/proposal-requirements";
import { timeSlots, workSchedules } from "../src/lib/proposal-availability";

const source = "Empresa simulada · Datos sintéticos";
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

function localDatabase() {
  const expected = resolve(".data", "empleo.sqlite");
  const configured = resolve(
    process.env.EMPLEO_DATA_DIR || ".data",
    "empleo.sqlite",
  );
  const url = new URL(process.env.APP_BASE_URL || "http://localhost:3413");
  if (
    process.env.NODE_ENV === "production" ||
    url.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    (process.env.MAIL_TRANSPORT && process.env.MAIL_TRANSPORT !== "local") ||
    expected !== configured ||
    realpathSync(expected) !== join(realpathSync("."), ".data", "empleo.sqlite")
  ) {
    throw new Error(
      "Esta carga requiere la base .data del portal local de desarrollo.",
    );
  }
  return db();
}

// Small, valid, downloadable PDF. Object offsets are byte counts because all text is ASCII.
function sampleCv() {
  const text =
    "BT /F1 14 Tf 48 730 Td (Curriculum de prueba - datos sinteticos) Tj ET\n";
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
const day = 86_400_000;
const now = Date.now();
const timestamp = (ms: number) =>
  new Date(ms).toISOString().slice(0, 19).replace("T", " ");
const serial = (n: number) => String(n + 1).padStart(3, "0");
const jobId = (i: number) => "demo-local-oferta-" + serial(i);
const sampleName = (i: number) =>
  firstNames[i % 10] + " " + surnames[Math.floor(i / 10) % 10];
const sampleEmail = (i: number) => "perfil-" + serial(i) + "@example.invalid";
const samplePhone = (i: number) => "0000000" + serial(i);
const jobCreated = (i: number) =>
  now - (((i * 47) % 170) + 2) * day - i * 97_000;

const database = localDatabase();
try {
  const result = transaction(database, () => {
    const jobInsert = database.prepare(`INSERT INTO jobs
      (id,title,description,location,source,status,fields,created_at)
      VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`);
    const applicationInsert = database.prepare(`INSERT INTO applications
      (id,job_id,job_key,job_title,name,email,phone,answers,cv,created_at,reviewed_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`);
    const proposalInsert = database.prepare(`INSERT INTO proposals
      (id,kind,title,payload,status,review_note,reviewed_at,created_at)
      VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`);
    const counts = { ofertas: 0, postulaciones: 0, propuestas: 0 };
    // Use the tables directly so local fixtures never create publication or mail events.
    for (let i = 0; i < 100; i++) {
      const [role, task] = sectors[i % sectors.length];
      const location =
        locations[Math.floor(i / 10 + (i % 10)) % locations.length];
      const ageBand = (i * 13) % 100;
      const status =
        ageBand < 71 ? "open" : ageBand < 91 ? "closed" : "unverified";
      const shift = workSchedules[i % 5 === 0 ? 1 : 0];
      const job = jobSchema.parse({
        title: role,
        location,
        source,
        status,
        fields,
        description: `Datos sintéticos para pruebas locales.\n${task}\nJornada: ${shift}.\nModalidad: Presencial.\nRequisitos: ${quickRequirements[i % quickRequirements.length]}.`,
      });
      counts.ofertas += Number(
        jobInsert.run(
          jobId(i),
          job.title,
          job.description,
          location,
          source,
          status,
          JSON.stringify(fields),
          timestamp(jobCreated(i)),
        ).changes,
      );
    }
    const cv = sampleCv();
    const findJob = database.prepare(
      "SELECT title,source,created_at FROM jobs WHERE id=?",
    );
    for (let i = 0; i < 100; i++) {
      // Concentrate a share of applications on popular roles, leaving some jobs without responses.
      const jobIndex = i % 3 === 0 ? i % 10 : (i * 17) % 89;
      const id = jobId(jobIndex);
      const record = findJob.get(id);
      if (!record || record.source !== source)
        throw new Error("Una referencia sintética coincide con otra oferta.");
      const created = Date.parse(
        String(record.created_at).replace(" ", "T") + "Z",
      );
      const applied =
        created + (now - created) * (0.05 + ((i * 23) % 90) / 100);
      const answer = {
        label: fields[0].label,
        answer: fields[0].options![i % 3],
      };
      counts.postulaciones += Number(
        applicationInsert.run(
          "demo-local-postulacion-" + serial(i),
          id,
          id,
          String(record.title),
          sampleName(i) + " (simulado)",
          sampleEmail(i),
          samplePhone(i),
          JSON.stringify([answer]),
          cv,
          timestamp(applied),
          i % 5 < 3 ? timestamp(Math.min(now, applied + (i % 4 + 1) * day)) : null,
        ).changes,
      );
    }
    for (let i = 0; i < 100; i++) {
      const kind = (i * 7) % 100 < 62 ? "empleo" : "habilidad";
      const [role, task, skill] = sectors[i % sectors.length];
      const id = "de303f00-0000-4000-8000-" + String(i + 1).padStart(12, "0");
      const common = {
        requestId: id,
        title: (kind === "empleo" ? role : skill) + " (simulado)",
        description: "Propuesta sintética de prueba. " + task,
        contactName: sampleName((i + 31) % 100) + " (simulado)",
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
      const created = now - (((i * 43) % 150) + 1) * day;
      const state = (i * 17) % 100;
      const status =
        state < 40 ? "pending" : state < 86 ? "approved" : "rejected";
      const reviewed =
        status === "pending"
          ? null
          : timestamp(Math.min(now, created + ((i % 7) + 1) * day));
      counts.propuestas += Number(
        proposalInsert.run(
          id,
          kind,
          proposal.title,
          JSON.stringify(proposal),
          status,
          reviewed ? "Revisión simulada." : "",
          reviewed,
          timestamp(created),
        ).changes,
      );
    }
    return counts;
  });
  console.log("Registros sintéticos agregados:", result);
} finally {
  database.close();
}
