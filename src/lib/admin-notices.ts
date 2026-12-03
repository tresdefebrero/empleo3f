import {
  actionNotices,
  batchLabels,
  type NoticeTone,
} from "@/constants/admin/notices";

export { actionNotices, type NoticeTone } from "@/constants/admin/notices";
export type AdminNotice = { tone: NoticeTone; message: string };

export function withNotice(path: string, code: keyof typeof actionNotices) {
  const join = path.includes("?") ? "&" : "?";
  return (
    path +
    join +
    new URLSearchParams({ aviso: code, operacion: crypto.randomUUID() })
  );
}

export function batchNotice(
  kind: "offers" | "proposals",
  action: string,
  changed: number,
  skipped: number,
): AdminNotice {
  const noun = kind === "offers" ? "oferta" : "propuesta";
  const amount = (n: number) => n + " " + noun + (n === 1 ? "" : "s");
  const adjective = (batchLabels[action] ?? "actualizada").replace(
    /^([^ ]+)/,
    (first) => first + (changed === 1 ? "" : "s"),
  );
  const parts: string[] = [];
  if (changed) parts.push(amount(changed) + " " + adjective + ".");
  if (skipped || !changed) parts.push(amount(skipped) + " sin cambios.");
  return { tone: changed ? "success" : "info", message: parts.join(" ") };
}
