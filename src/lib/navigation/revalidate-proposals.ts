import { revalidateLocalized } from "./revalidate-localized";

export async function revalidateProposalViews(id?: string) {
  const key = id === undefined ? "[id]" : encodeURIComponent(id);
  await revalidateLocalized([
    "/admin",
    "/admin/propuestas",
    "/admin/propuestas/" + key,
  ]);
}
