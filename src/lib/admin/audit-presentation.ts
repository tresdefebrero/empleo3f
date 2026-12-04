import { getTranslations } from "next-intl/server";
import type { Job } from "@/types/offers/offer";
import { formatArgentinaDateTime } from "@/utils/date/format";
import { parseStoredTimestamp } from "@/utils/date/sqlite";

const timestampFields = new Set([
  "created_at",
  "expires_at",
  "revoked_at",
  "reviewed_at",
  "dismissed_at",
]);

export async function getAuditPresentation() {
  const [t, application] = await Promise.all([
    getTranslations("adminHistory"),
    getTranslations("application"),
  ]);

  function label(
    category: "actions" | "entities" | "fields" | "values",
    value: string,
  ) {
    const key = `${category}.${value}` as const;
    return t.has(key) ? t(key) : value;
  }

  function formatValue(value: unknown, field: string) {
    if (value === undefined) return t("values.unavailable");
    if (value === null || value === "") return t("values.empty");
    if (field === "has_note" || typeof value === "boolean")
      return t(value ? "values.yes" : "values.no");
    if (timestampFields.has(field)) {
      const date =
        typeof value === "number"
          ? new Date(value)
          : typeof value === "string"
            ? parseStoredTimestamp(value)
            : undefined;
      if (date && !Number.isNaN(date.valueOf()))
        return formatArgentinaDateTime(date, "withSeconds");
    }
    if (field === "fields" && value === "[formulario inválido]")
      return t("values.invalidQuestionnaire");
    if (field === "fields" && typeof value === "string" && value.startsWith("[")) {
      try {
        const entries = JSON.parse(value) as Job["fields"];
        return (
          entries.map((entry) => {
            const key = `fieldTypes.${entry.type}` as const;
            return t("values.question", {
              label: entry.label,
              type: application.has(key) ? application(key) : entry.type,
              requirement: application(entry.required ? "required" : "optionalLabel"),
              options: entry.options?.length
                ? t("values.questionOptions", { options: entry.options.join(", ") })
                : "",
            });
          }).join("\n") || t("values.noQuestions")
        );
      } catch {
        return value;
      }
    }
    if (
      typeof value === "string" &&
      ["publication", "frequency", "status", "kind"].includes(field)
    ) {
      return label("values", value);
    }
    return typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
  }

  return { t, label, formatValue };
}
