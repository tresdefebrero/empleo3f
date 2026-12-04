"use client";

import { useToast } from "@/hooks/feedback/useToast";
import { useFormSubmission } from "@/hooks/forms/useFormSubmission";
import { apiMessage } from "@/lib/api/client";
import { sendApplicantEmail } from "@/services/applications/applicant-client";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";

export function useApplicantEmail(id: string) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const [to, setTo] = useState("");
  const { pending: busy, isPending, run } = useFormSubmission();
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const request = useRef({ to: "", requestId: "" });

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending() || result) return;
    const recipient = to.trim();
    setError("");
    await run(async () => {
      try {
        if (request.current.to !== recipient)
          request.current = { to: recipient, requestId: crypto.randomUUID() };
        const body = await sendApplicantEmail(id, request.current, t("emailFailed"));
        const feedback =
          body.status === "sent"
            ? "emailSent"
            : body.changed === false
              ? "emailAlreadyQueued"
              : "emailQueued";
        const message = t(feedback, { recipient });
        setResult(message);
        notify({
          tone:
            body.changed === false || body.status === "sent" ? "info" : "success",
          message,
        });
      } catch (error) {
        const message = apiMessage(error, t("emailUnconfirmed"));
        setError(message);
        notify({ tone: "error", message });
      }
    });
  }

  function changeRecipient(value: string) {
    setTo(value);
    setResult("");
    setError("");
  }

  return { to, busy, result, error, send, changeRecipient };
}
