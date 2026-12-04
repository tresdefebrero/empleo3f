import { auditActions } from "@/constants/admin/history";

export function auditActionLabel(action: string) {
  return auditActions[action] ?? action;
}

export function formatAuditValue(value: unknown, field?: string) {
  if (value === undefined) return "—";
  if (value === null || value === "") return "Sin valor";
  if (field === "has_note") return value ? "Sí" : "No";
  if (
    field === "fields" &&
    typeof value === "string" &&
    value.startsWith("[")
  ) {
    try {
      const entries = JSON.parse(value) as {
        label: string;
        type: string;
        required: boolean;
        options?: string[];
      }[];
      return (
        entries
          .map((entry) =>
            [
              entry.label,
              entry.type,
              entry.required ? "Obligatorio" : "Opcional",
              entry.options?.join(", "),
            ]
              .filter(Boolean)
              .join(" · "),
          )
          .join("\n") || "Sin campos"
      );
    } catch {
      return value;
    }
  }
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (
    typeof value === "string" &&
    ["publication", "frequency", "status", "kind"].includes(field ?? "")
  ) {
    const labels: Record<string, string> = {
      draft: "Borrador",
      published: "Publicada",
      archived: "Archivada",
      daily: "Diaria",
      weekly: "Semanal",
      open: "Abierta",
      closed: "Cerrada",
      unverified: "Sin verificar",
      pending: "Pendiente",
      approved: "Aprobada",
      rejected: "Rechazada",
      empleo: "Oferta de empleo",
      habilidad: "Habilidad",
    };
    return labels[value] ?? value;
  }
  return typeof value === "object"
    ? JSON.stringify(value, null, 2)
    : String(value);
}
