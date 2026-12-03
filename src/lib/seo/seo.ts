export { publicPages } from "@/constants/seo";
export const publicOrigin = new URL(
  process.env.APP_BASE_URL || "https://empleo3f.vacainteligente.com",
).origin;

export function allowsIndexing(origin: string, host: string | null) {
  const url = new URL(origin);
  return (
    url.protocol === "https:" &&
    host?.toLowerCase() === url.host &&
    (url.hostname === "tresdefebrero.gob.ar" ||
      url.hostname.endsWith(".tresdefebrero.gob.ar"))
  );
}
export const absolute = (path: string) => new URL(path, publicOrigin).href;
