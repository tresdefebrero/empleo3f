import type { AdminOfferTranslations } from "@/types/offers/admin-feedback";
import { OfferMutationError } from "@/services/offers/mutation-error";
import type { ZodIssue } from "zod";

export function offerMutationMessage(t: AdminOfferTranslations, error: unknown) {
  return t(
    error instanceof OfferMutationError ? error.code : "offerChangeFailed",
  );
}

export function offerValidationMessage(t: AdminOfferTranslations, issue: ZodIssue) {
  if (issue.code === "custom") {
    const key = issue.params?.translationKey;
    if (
      key === "missingOptions" ||
      key === "uniqueOptions" ||
      key === "invalidSourceUrl" ||
      key === "singleCv"
    )
      return t(key);
  }
  const [first, , nested] = issue.path;
  const key =
    first === "fields" && (nested === "label" || nested === "options")
      ? nested
      : first;
  const fields = [
    "title",
    "description",
    "location",
    "source",
    "sourceUrl",
    "status",
    "fields",
    "publication",
    "label",
    "options",
  ] as const;
  const field = t(`fields.${fields.find((name) => name === key) ?? "data"}`);
  if (issue.code === "too_small" && typeof issue.minimum === "number") {
    if (issue.origin === "string" && issue.minimum === 1)
      return t("requiredField", { field });
    return t(issue.origin === "array" ? "tooFewItems" : "tooShort", {
      field,
      count: issue.minimum,
    });
  }
  if (issue.code === "too_big" && typeof issue.maximum === "number")
    return t(issue.origin === "array" ? "tooManyItems" : "tooLong", {
      field,
      count: issue.maximum,
    });
  return t("invalidField", { field });
}
