"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { MAX_CV } from "@/constants/application";
import { apiMessage, fetchJson } from "@/lib/api/client";
import { applicationSections } from "@/lib/applications/application-sections";
import { applicationFieldError } from "@/services/applications/field-validation";
import { applicationReceipt } from "@/schemas/applications/receipt";
import { parseAnswers } from "@/services/applications/answers";
import type { ApplicationReviewRow, ApplyFormProps } from "@/types/applications/form";

export function useApplicationForm(job: ApplyFormProps["job"]) {
  const t = useTranslations("application");
  const groups = useMemo(
    () => applicationSections(job.fields, (name) => t(`defaultFields.${name}`)),
    [job.fields, t],
  );
  const [step, setStep] = useState(0),
    [error, setError] = useState(""),
    [rows, setRows] = useState<ApplicationReviewRow[]>([]),
    [sending, setSending] = useState(false),
    [done, setDone] = useState(false);
  const working = useRef(false),
    heading = useRef<HTMLHeadingElement>(null),
    visited = useRef(false);
  useEffect(() => {
    if (visited.current) heading.current?.focus();
  }, [step, done]);
  function move(to: number) {
    visited.current = true;
    setError("");
    setStep(to);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working.current) return;
    const form = event.currentTarget,
      data = new FormData(form);
    setError("");
    if (step < 2) {
      const panel = form.querySelector<HTMLElement>(
        '[data-step="' + step + '"]',
      )!;
      for (const element of panel.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea")) {
        if (!element.reportValidity()) return;
        if (
          element.required &&
          element instanceof HTMLInputElement &&
          ["text", "tel", "email"].includes(element.type) &&
          !element.value.trim()
        ) {
          setError(t("requiredFields"));
          element.focus();
          return;
        }
      }
      for (const field of groups[step]) {
        const { type } = field;
        if (!["date", "email", "tel"].includes(type)) continue;
        const message = applicationFieldError(
          type,
          field.label,
          String(data.get(field.name) || ""),
        );
        if (message) {
          setError(message);
          panel
            .querySelector<HTMLElement>('[name="' + field.name + '"]')
            ?.focus();
          return;
        }
      }
      for (const group of panel.querySelectorAll<HTMLElement>(
        "[data-required-group]",
      )) {
        if (!data.getAll(group.dataset.requiredGroup!).length) {
          setError(t("requiredOption", {
            field: group.querySelector("legend")?.textContent ?? "",
          }));
          group.querySelector("input")?.focus();
          return;
        }
      }
      if (step === 1) {
        const cv = data.get("cv");
        if (!(cv instanceof File) || !cv.size || cv.size > MAX_CV) {
          setError(t("pdfRequired"));
          return;
        }
        working.current = true;
        setSending(true);
        try {
          const start = await cv.slice(0, 5).text(),
            end = await cv.slice(-2048).text();
          if (start !== "%PDF-" || !end.includes("%%EOF")) {
            setError(t("invalidPdf"));
            return;
          }
          parseAnswers(job.fields, data);
          setRows(
            groups.flat().map((f) => ({
              label: f.label,
              value:
                data
                  .getAll(f.name)
                  .map((v) => (typeof v === "string" ? v : v.name))
                  .filter(Boolean)
                  .join(" · ") || t("emptyAnswer"),
            })),
          );
        } catch (e) {
          setError(e instanceof Error ? e.message : t("reviewInvalid"));
          return;
        } finally {
          working.current = false;
          setSending(false);
        }
      }
      move(step + 1);
      return;
    }
    working.current = true;
    setSending(true);
    try {
      await fetchJson(
        "/api/ofertas/" + encodeURIComponent(job.id) + "/postular",
        { method: "POST", body: data },
        applicationReceipt,
        t("sendError"),
      );
      setDone(true);
    } catch (error) {
      setError(apiMessage(error, t("networkError")));
    } finally {
      working.current = false;
      setSending(false);
    }
  }
  return { groups, step, error, rows, sending, done, heading, move, submit };
}
