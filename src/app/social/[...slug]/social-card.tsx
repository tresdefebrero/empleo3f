import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getJob } from "@/lib/db";
import { sectorName } from "@/lib/job-sectors";

type CardData = {
  section: string;
  title: string;
  description: string;
  photo?: boolean;
  reference?: string;
  status?: string;
};
const pages: Record<string, CardData> = {
  inicio: {
    section: "Portal de empleo",
    title: "Encontrá trabajo en Tres de Febrero",
    description:
      "Ofertas de empleo, orientación y servicios para la comunidad.",
    photo: true,
  },
  ofertas: {
    section: "Portal de empleo",
    title: "Ofertas de empleo",
    description:
      "Buscá por puesto, sector o localidad y consultá cómo postularte.",
    photo: true,
  },
  ayuda: {
    section: "Orientación laboral",
    title: "Ayuda para buscar empleo",
    description:
      "Respuestas sobre postulaciones, alertas y atención de la Oficina de Empleo.",
  },
  "ayuda/cv": {
    section: "Centro de ayuda",
    title: "Cómo armar tu CV",
    description: "Una guía con ejemplos y una herramienta para adaptar tu currículum al puesto.",
  },
  asistente: {
    section: "Orientación laboral",
    title: "Asistente de empleo",
    description:
      "Consultá qué ofertas están disponibles y cómo presentar tu postulación.",
  },
  alertas: {
    section: "Portal de empleo",
    title: "Alertas de empleo",
    description:
      "Recibí por correo nuevas ofertas de los sectores que te interesan.",
  },
  "propuestas/empleo": {
    section: "Propuestas de la comunidad",
    title: "Proponé una oferta de empleo",
    description: "Presentá una búsqueda laboral para que el equipo la revise.",
  },
  "propuestas/habilidad": {
    section: "Propuestas de la comunidad",
    title: "Ofrecé tu habilidad",
    description:
      "Acercá un oficio, un servicio o un taller a la comunidad de Tres de Febrero.",
  },
};
export function socialCardData(parts: string[]): CardData | undefined {
  const last = parts.at(-1);
  if (!last?.endsWith(".png")) return;
  const path = [...parts.slice(0, -1), last.slice(0, -4)];
  const key = path.join("/");
  if (Object.hasOwn(pages, key)) return pages[key];
  if (path.length !== 2 || path[0] !== "ofertas" || !path[1]) return;
  const job = getJob(path[1]);
  if (!job) return;
  const location =
    job.location &&
    !/^(sin especificar|no informad[oa]|a confirmar)$/i.test(
      job.location.trim(),
    )
      ? job.location.trim()
      : "";
  return {
    section: "Oferta de empleo",
    title: job.title,
    description: [sectorName(job.title), location]
      .filter(Boolean)
      .join("  ·  "),
    reference: job.id,
    status:
      job.status === "open"
        ? "Abierta a postulaciones"
        : job.status === "closed"
          ? "Convocatoria cerrada"
          : "Vigencia a confirmar",
  };
}
async function readAssets() {
  const root = join(process.cwd(), "public");
  const [logo, photo, regular, semibold] = await Promise.all([
    readFile(join(root, "marca-municipal.png")),
    readFile(join(root, "social-assets/equipo.jpg")),
    readFile(join(root, "social-assets/montserrat-regular.ttf")),
    readFile(join(root, "social-assets/montserrat-semibold.ttf")),
  ]);
  return {
    logo: "data:image/png;base64," + logo.toString("base64"),
    photo: "data:image/jpeg;base64," + photo.toString("base64"),
    fonts: [
      {
        name: "Montserrat",
        data: regular,
        weight: 400 as const,
        style: "normal" as const,
      },
      {
        name: "Montserrat",
        data: semibold,
        weight: 600 as const,
        style: "normal" as const,
      },
    ],
  };
}
let assetsPromise: ReturnType<typeof readAssets> | undefined;
function siteName() {
  try {
    const host = new URL(process.env.APP_BASE_URL || "").hostname;
    if (
      host &&
      host !== "localhost" &&
      !host.includes(":") &&
      !/^\d+\./.test(host)
    )
      return host;
  } catch {}
  return "Tres de Febrero · Buenos Aires";
}
export async function renderSocialCard(data: CardData, story: boolean) {
  const assets = await (assetsPromise ??= readAssets().catch((error) => {
    assetsPromise = undefined;
    throw error;
  }));
  const w = story ? 1080 : 1200,
    h = story ? 1920 : 630;
  const navy = "#1d406f",
    mint = "#e2f0eb",
    aqua = "#b6dce4",
    gold = "#dd930c";
  const margin = story ? 78 : 58;
  const titleSize = story
    ? data.title.length > 110
      ? 66
      : data.title.length > 60
        ? 83
        : 104
    : data.title.length > 110
      ? 48
      : data.title.length > 75
        ? 56
        : data.title.length > 49
          ? 66
          : 78;
  const filename =
    "empleo-3f" +
    (data.reference
      ? "-" + data.reference.replace(/[^a-zA-Z0-9_-]/g, "-")
      : "") +
    "-historia.png";
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: w,
        height: h,
        color: navy,
        fontFamily: "Montserrat",
        backgroundColor: mint,
      }}
    >
      <div
        style={{
          height: story ? 258 : 106,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: margin,
          paddingRight: margin,
          paddingTop: story ? 50 : 0,
          backgroundColor: "white",
        }}
      >
        <img
          src={assets.logo}
          alt=""
          width={story ? 425 : 330}
          height={story ? 90 : 70}
        />
        <span
          style={{
            fontSize: story ? 34 : 24,
            fontWeight: 600,
            letterSpacing: -1,
          }}
        >
          Empleo 3F
        </span>
      </div>
      <div
        style={{
          display: "flex",
          position: "relative",
          flexDirection: "column",
          flex: 1,
          paddingLeft: margin,
          paddingRight: margin,
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {!data.photo && (
          <div
            style={{
              position: "absolute",
              display: "flex",
              right: story ? -190 : -120,
              bottom: story ? -200 : -260,
              width: story ? 520 : 410,
              height: story ? 520 : 410,
              backgroundColor: aqua,
              borderRadius: "50%",
            }}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: story ? "column" : "row",
            alignItems: story ? "stretch" : "center",
            gap: story ? 76 : 48,
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: data.photo && !story ? 679 : w - margin * 2,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: story ? 31 : 21,
                fontWeight: 600,
                letterSpacing: 2.5,
                textTransform: "uppercase",
              }}
            >
              {data.section}
            </span>
            <div
              style={{
                display: "flex",
                height: story ? 9 : 6,
                width: story ? 94 : 62,
                backgroundColor: gold,
                marginTop: story ? 26 : 14,
                marginBottom: story ? 52 : 27,
              }}
            />
            <span
              style={{
                fontSize: titleSize,
                fontWeight: 600,
                lineHeight: 1.08,
                letterSpacing: story ? -3 : -2.3,
                wordBreak: "break-word",
              }}
            >
              {data.title}
            </span>
            <span
              style={{
                fontSize: story ? 39 : 27,
                lineHeight: 1.35,
                marginTop: story ? 42 : 20,
                maxWidth: story ? 910 : 930,
                wordBreak: "break-word",
              }}
            >
              {data.description}
            </span>
            {data.status && (
              <span
                style={{
                  alignSelf: "flex-start",
                  marginTop: story ? 44 : 20,
                  padding: story ? "13px 26px" : "7px 17px",
                  fontSize: story ? 29 : 20,
                  fontWeight: 600,
                  border: "2px solid #6f9b92",
                  borderRadius: 40,
                }}
              >
                {data.status}
              </span>
            )}
          </div>
          {data.photo && (
            <img
              alt=""
              src={assets.photo}
              width={story ? 924 : 358}
              height={story ? 450 : 290}
              style={{ objectFit: "cover", objectPosition: "center" }}
            />
          )}
        </div>
      </div>
      <div
        style={{
          height: story ? 257 : 76,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: navy,
          color: "white",
          paddingLeft: margin,
          paddingRight: margin,
          paddingBottom: story ? 60 : 0,
          gap: 20,
        }}
      >
        <span style={{ fontSize: story ? 32 : 22, fontWeight: 600 }}>
          {siteName()}
        </span>
        {data.reference && (
          <span style={{ fontSize: story ? 28 : 18 }}>
            Ref. {data.reference}
          </span>
        )}
      </div>
    </div>,
    {
      width: w,
      height: h,
      fonts: assets.fonts,
      headers: {
        "Cache-Control": data.reference ? "no-store" : "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        ...(story
          ? { "Content-Disposition": 'attachment; filename="' + filename + '"' }
          : {}),
      },
    },
  );
}
