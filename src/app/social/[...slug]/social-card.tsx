import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { publicPages } from "@/constants/seo";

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
export async function socialCardData(
  parts: string[],
): Promise<CardData | undefined> {
  const last = parts.at(-1);
  if (!last?.endsWith(".png")) return;
  const path = [...parts.slice(0, -1), last.slice(0, -4)];
  const key = path.join("/");
  const page = key === "inicio" ? "/" : "/" + key;
  const t = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "social",
  });
  if (Object.hasOwn(publicPages, page)) {
    const section = publicPages[page as keyof typeof publicPages];
    return {
      section: t(`pages.${section}.section`),
      title: t(`pages.${section}.title`),
      description: t(`pages.${section}.description`),
      photo: section === "home" || section === "offers",
    };
  }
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
    section: t("offer.section"),
    title: job.title,
    description: [sectorName(job.title), location]
      .filter(Boolean)
      .join("  ·  "),
    reference: job.id,
    status: t(`offer.status.${job.status}`),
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
function siteName(fallback: string) {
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
  return fallback;
}
export async function renderSocialCard(data: CardData, story: boolean) {
  const assets = await (assetsPromise ??= readAssets().catch((error) => {
    assetsPromise = undefined;
    throw error;
  }));
  const t = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "social",
  });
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
    (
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
            {siteName(t("location"))}
          </span>
          {data.reference && (
            <span style={{ fontSize: story ? 28 : 18 }}>
              Ref. {data.reference}
            </span>
          )}
        </div>
      </div>
    ),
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
