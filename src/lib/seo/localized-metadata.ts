import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { publicPages } from "@/constants/seo";
import { absolute, allowsIndexing, publicOrigin } from "./seo";

export async function sectionCopy(
  path: keyof typeof publicPages,
  locale?: string,
) {
  const t = locale
    ? await getTranslations({ locale, namespace: "seo.sections" })
    : await getTranslations("seo.sections");
  const key = publicPages[path];
  return { title: t(`${key}.title`), description: t(`${key}.description`) };
}

export async function sectionMetadata(
  path: keyof typeof publicPages,
  locale: string,
) {
  const { title, description } = await sectionCopy(path, locale);
  return pageMetadata(path, title, description, { locale });
}

export async function pageMetadata(
  path: string,
  title: string,
  description: string,
  {
    locale,
    indexable = true,
    revision,
    imagePath = "/social" + (path === "/" ? "/inicio" : path) + ".png",
  }: { locale: string; indexable?: boolean; revision?: number; imagePath?: string },
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo" });
  const crawlable = allowsIndexing(publicOrigin, new URL(publicOrigin).host);
  const url = absolute(path);
  const image = absolute(
    imagePath + (revision === undefined ? "" : "?v=" + revision),
  );
  const alt = t("imageAlt", { title });
  const preview = { url, title, description };
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: crawlable && indexable,
      follow: crawlable,
      ...(crawlable && indexable && { "max-image-preview": "large" }),
    },
    openGraph: {
      ...preview,
      type: "website",
      siteName: t("siteName"),
      locale: t("languageTag").replace("-", "_"),
      images: [
        {
          url: image,
          secureUrl: image,
          type: "image/png",
          width: 1200,
          height: 630,
          alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}
