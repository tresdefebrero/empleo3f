"use client";

import { remoteLocation } from "@/constants/proposals";
import { useFormSubmission } from "@/hooks/forms/useFormSubmission";
import { apiMessage, fetchJson, jsonBody } from "@/lib/api/client";
import { proposalReceipt } from "@/schemas/proposals/receipt";
import { proposalSchema } from "@/schemas/proposals/submission";
import { phoneNumber } from "@/schemas/shared/phone-number";
import type { ProposalFormReceipt, ProposalType } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";

function reportInvalid(input: HTMLInputElement | HTMLTextAreaElement, message: string) {
  input.setCustomValidity(message);
  input.reportValidity();
  input.setCustomValidity("");
}

function proposalFields(form: FormData, type: ProposalType) {
  const isJob = type === "empleo";
  if (isJob && form.get("location") === remoteLocation)
    form.delete("address");
  if (!form.get("workSchedule")) form.delete("workSchedule");

  return {
    ...Object.fromEntries(
      Array.from(form, ([name, value]) => [name, String(value).trim()]),
    ),
    ...(!isJob && form.has("timeSlots") && { timeSlots: form.getAll("timeSlots") }),
    ...(isJob && {
      quickRequirements: form.getAll("quickRequirements"),
      screeningQuestions: form.getAll("screeningQuestions").map((value) => String(value).trim()),
      cudOutreach: form.has("cudOutreach"),
      offersAdjustments: form.has("offersAdjustments"),
    }),
  };
}

export function useProposalForm(type: ProposalType) {
  const t = useTranslations("proposalForm");
  const { pending: sending, isPending, run } = useFormSubmission();
  const [receipt, setReceipt] = useState<ProposalFormReceipt | null>(null);
  const [error, setError] = useState("");
  const request = useRef({ fingerprint: "", id: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending()) return;
    const form = event.currentTarget;

    for (const item of form.elements) {
      if (
        (item instanceof HTMLInputElement || item instanceof HTMLTextAreaElement) &&
        item.required &&
        !item.value.trim()
      ) {
        reportInvalid(item, t("required"));
        return;
      }
    }
    const phone = form.elements.namedItem("contactPhone");
    if (
      phone instanceof HTMLInputElement &&
      phone.value.trim() &&
      !phoneNumber.safeParse(phone.value).success
    ) {
      reportInvalid(phone, t("contactPhoneInvalid"));
      return;
    }

    const fields = new FormData(form);
    const data = proposalFields(fields, type);
    const fingerprint = JSON.stringify(data);
    if (request.current.fingerprint !== fingerprint)
      request.current = { fingerprint, id: crypto.randomUUID() };

    setError("");
    await run(async () => {
      try {
        const payload = proposalSchema.safeParse({ ...data, type, requestId: request.current.id });
        if (!payload.success) {
          setError(t("invalidFields"));
          return;
        }
        const result = await fetchJson(
          "/api/propuestas",
          { method: "POST", ...jsonBody(payload.data) },
          proposalReceipt,
          t("failed"),
        );
        setReceipt({
          id: result.id,
          confirmed: result.status === "confirmed",
          contactEmail: String(fields.get("contactEmail") ?? "").trim(),
        });
      } catch (error) {
        setError(apiMessage(error, t("uncertain")));
      }
    });
  }

  return { error, receipt, sending, submit };
}
