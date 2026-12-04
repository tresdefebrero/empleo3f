import type { Job } from "@/types/offers/offer";
import { foldText } from "@/utils/text/fold";

const numericId = /^\d+$/;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const numericSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*-(\d+)$/;
const separatedSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*--(.+)$/u;

export function publicOfferSegment({ id, title }: Pick<Job, "id" | "title">) {
  const role = foldText(title)
    .replace(/([a-z])\/[ao]\b/g, "$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 90)
    .replace(/-+$/, "");
  return (role || "oferta") + (numericId.test(id) ? "-" : "--") + id;
}

export function publicOfferPath(job: Pick<Job, "id" | "title">) {
  return "/ofertas/" + encodeURIComponent(publicOfferSegment(job));
}

export function publicApplicationPath(job: Pick<Job, "id" | "title">) {
  return publicOfferPath(job) + "/postular";
}

export function offerSocialImagePath(id: string) {
  return "/social/ofertas/" + encodeURIComponent(id) + ".png";
}

export function offerIdFromSegment(segment: string) {
  if (uuid.test(segment)) return segment;
  return separatedSlug.exec(segment)?.[1] ?? numericSlug.exec(segment)?.[1] ?? segment;
}
