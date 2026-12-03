import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { absolute, allowsIndexing, publicOrigin } from "@/lib/seo/seo";

export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!allowsIndexing(publicOrigin, (await headers()).get("host")))
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/propuestas/confirmar",
        "/alertas/",
        "/ofertas/*/postular",
      ],
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
