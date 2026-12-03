import { navy, teal, ink, muted, margin } from "@/constants/pdf";

import { desc, eq, sql } from "drizzle-orm";
import { applications } from "@/services/applications/schema/application";
import { jobs } from "@/services/offers/schema/offer";
import type { Database } from "@/services/database/connection";
import { join } from "node:path";
import PDFKit from "pdfkit";
import { PDFDocument, PDFName } from "pdf-lib";

const fontPath = (filename: string) =>
  join(process.cwd(), "node_modules", "dejavu-fonts-ttf", "ttf", filename);
const regular = fontPath("DejaVuSans.ttf"),
  bold = fontPath("DejaVuSans-Bold.ttf");

type Application = {
  id: string;
  job_key: string;
  job_title: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  reviewed_at: string | null;
  dismissed_at: string | null;
  answers: string;
  cv: Uint8Array;
};

function utc(raw: string) {
  return raw.replace(/T/, " ").replace(/(\.\d+)?Z$/, "") + " UTC";
}

// PDFKit writes text as PDF text operators. Input is never interpreted as HTML or a link.
function printable(value: string) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "    ")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
}

async function sheet(
  title: string,
  series: string,
  render: (doc: PDFKit.PDFDocument) => void,
) {
  const doc = new PDFKit({
    size: "A4",
    bufferPages: true,
    font: regular,
    margins: { top: 78, left: margin, right: margin, bottom: 64 },
    info: { Title: title, Author: "Empleo 3F" },
  });
  const chunks: Buffer[] = [];
  const completed = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  render(doc);
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    const { width, height } = doc.page;
    doc.rect(0, 0, width, 7).fill(navy);
    doc.rect(0, 0, 94, 7).fill(teal);
    doc
      .font(bold)
      .fontSize(12)
      .fillColor(navy)
      .text("Empleo 3F", margin, 31, { lineBreak: false });
    doc
      .font(regular)
      .fontSize(9)
      .fillColor(muted)
      .text("Municipalidad de Tres de Febrero", 130, 34, { lineBreak: false });
    doc
      .moveTo(margin, 56)
      .lineTo(width - margin, 56)
      .strokeColor("#c7d9de")
      .stroke();
    doc
      .moveTo(margin, height - 47)
      .lineTo(width - margin, height - 47)
      .stroke();
    // The footer sits outside the body margin. A fixed line never consumes body space.
    doc.page.margins.bottom = 0;
    doc
      .font(regular)
      .fontSize(8)
      .fillColor(muted)
      .text(series, margin, height - 36, { lineBreak: false });
    doc.text(`${i + 1} / ${count}`, width - margin - 45, height - 36, {
      width: 45,
      align: "right",
      lineBreak: false,
    });
  }
  doc.end();
  return completed;
}

function room(doc: PDFKit.PDFDocument, needed: number) {
  if (doc.y + needed > doc.page.height - doc.page.margins.bottom) doc.addPage();
}
function heading(doc: PDFKit.PDFDocument, eyebrow: string, title: string) {
  doc
    .font(bold)
    .fontSize(9)
    .fillColor(teal)
    .text(eyebrow.toLocaleUpperCase("es"));
  doc
    .moveDown(0.5)
    .font(bold)
    .fontSize(24)
    .fillColor(navy)
    .text(printable(title), { lineGap: 2 });
  doc.moveDown(0.45);
}
function section(doc: PDFKit.PDFDocument, label: string) {
  room(doc, 67);
  doc.moveDown(0.45).font(bold).fontSize(14).fillColor(navy).text(label);
  doc.moveDown(0.4);
}
function field(doc: PDFKit.PDFDocument, label: string, value: string) {
  const safeLabel = printable(label);
  doc.font(bold).fontSize(9);
  room(doc, Math.min(100, doc.heightOfString(safeLabel)) + 22);
  doc.fillColor(muted).text(safeLabel);
  doc
    .moveDown(0.13)
    .font(regular)
    .fontSize(11)
    .fillColor(ink)
    .text(printable(value) || "Sin respuesta", { lineGap: 1.5 });
  doc.moveDown(0.5);
}

async function appendPages(target: PDFDocument, source: PDFDocument) {
  for (const page of await target.copyPages(source, source.getPageIndices()))
    target.addPage(page);
}

async function readCv(bytes: Uint8Array) {
  if (!bytes?.length) return null;
  try {
    const cv = await PDFDocument.load(bytes, {
      updateMetadata: false,
      throwOnInvalidObject: true,
    });
    if (cv.isEncrypted || !cv.getPageCount()) return null;
    // Keep filled widget appearances as page content; omit interactive actions and external links.
    if (cv.catalog.has(PDFName.of("AcroForm")))
      cv.getForm().flatten({ updateFieldAppearances: false });
    for (const page of cv.getPages()) {
      page.node.delete(PDFName.of("Annots"));
      page.node.delete(PDFName.of("AA"));
      page.node.delete(PDFName.of("PresSteps"));
    }
    // Isolate copying failures to this CV, before adding any of its pages to the report.
    const safe = await PDFDocument.create();
    await appendPages(safe, cv);
    return safe;
  } catch {
    return null;
  }
}

async function appendApplication(
  target: PDFDocument,
  row: Application,
  series: string,
) {
  const cv = await readCv(row.cv);
  const bytes = await sheet(row.name, series, (doc) => {
    heading(doc, "Ficha de postulación", row.name);
    doc
      .font(regular)
      .fontSize(14)
      .fillColor(navy)
      .text(printable(row.job_title))
      .moveDown(0.7);
    field(doc, "Referencia de la oferta", row.job_key);
    field(doc, "Referencia de la postulación", row.id);
    field(doc, "Fecha de postulación", utc(row.created_at));
    field(
      doc,
      "Revisión",
      row.reviewed_at ? utc(row.reviewed_at) : "Pendiente",
    );
    field(
      doc,
      "Estado",
      row.dismissed_at
        ? "Descartada · " + utc(row.dismissed_at)
        : "En consideración",
    );
    section(doc, "Datos de contacto");
    field(doc, "Correo electrónico", row.email);
    field(doc, "Teléfono", row.phone);
    section(doc, "Respuestas del formulario");
    const answers = JSON.parse(row.answers) as {
      label: string;
      answer: string | string[];
    }[];
    if (!answers.length)
      doc
        .font(regular)
        .fontSize(11)
        .fillColor(ink)
        .text("Sin respuestas adicionales registradas.");
    for (const { label, answer } of answers)
      field(doc, label, Array.isArray(answer) ? answer.join("\n") : answer);
    section(doc, "Currículum");
    const pages = cv?.getPageCount();
    const note = pages
      ? `Adjunto a continuación · ${pages} ${pages === 1 ? "página" : "páginas"}.`
      : "No se pudo incorporar el CV a este informe. El archivo original está disponible para descarga desde el panel de administración.";
    doc.font(regular).fontSize(11).fillColor(ink).text(note);
  });
  await appendPages(target, await PDFDocument.load(bytes));
  if (cv) await appendPages(target, cv);
}

function readApplication(database: Database, id: string) {
  return database
    .select({
      id: applications.id,
      job_key: applications.job_key,
      job_title: applications.job_title,
      name: applications.name,
      email: applications.email,
      phone: applications.phone,
      created_at: applications.created_at,
      reviewed_at: applications.reviewed_at,
      dismissed_at: applications.dismissed_at,
      answers: applications.answers,
      cv: applications.cv,
    })
    .from(applications)
    .where(eq(applications.id, id))
    .get() as Application | undefined;
}
function metadata(doc: PDFDocument, title: string) {
  doc.setTitle(title);
  doc.setAuthor("Empleo 3F");
  doc.setLanguage("es-AR");
}

export async function createApplicationPdf(
  database: Database,
  applicationId: string,
): Promise<Uint8Array | null> {
  const row = readApplication(database, applicationId);
  if (!row) return null;
  const target = await PDFDocument.create();
  metadata(target, `Postulación · ${row.name}`);
  await appendApplication(target, row, "Ficha de postulación");
  return target.save();
}

export async function createOfferApplicationsPdf(
  database: Database,
  jobId: string,
): Promise<Uint8Array | null> {
  const job = database
    .select({ title: jobs.title })
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .get();
  const rows = database
    .select({
      id: applications.id,
      name: applications.name,
      job_title: applications.job_title,
      created_at: applications.created_at,
    })
    .from(applications)
    .where(eq(applications.job_key, jobId))
    .orderBy(desc(applications.created_at), sql`rowid DESC`)
    .all();
  if (!job && !rows.length) return null;
  const title = String(job?.title ?? rows[0].job_title);
  const target = await PDFDocument.create();
  metadata(target, `Postulaciones · ${title}`);
  const summary = await sheet(title, "Índice de postulaciones", (doc) => {
    heading(doc, "Postulaciones por oferta", title);
    field(doc, "Referencia de la oferta", jobId);
    section(
      doc,
      `${rows.length} ${rows.length === 1 ? "postulación recibida" : "postulaciones recibidas"}`,
    );
    for (const [index, row] of rows.entries())
      field(
        doc,
        `Ficha ${index + 1} · ${utc(String(row.created_at))}`,
        String(row.name),
      );
  });
  await appendPages(target, await PDFDocument.load(summary));
  for (const [index, row] of rows.entries()) {
    const application = readApplication(database, String(row.id));
    if (!application)
      throw new Error(
        "La lista de postulaciones cambió. Volvé a exportar la oferta.",
      );
    await appendApplication(
      target,
      application,
      `Ficha ${index + 1} de ${rows.length}`,
    );
  }
  return target.save();
}
