"use client";

import { sectorNames } from "@/constants/job-sectors";
import { apiMessage } from "@/lib/api/client";
import { requestSubscription } from "@/services/subscriptions/client";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

export function useSubscriptionForm() {
  const t = useTranslations("subscription");
  const [step, setStep] = useState<"email" | "categories" | "sent">("email");
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<string[]>(() => [...sectorNames]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const pending = useRef(false);
  const shouldFocus = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const allRef = useRef<HTMLInputElement>(null);
  const all = selected.length === sectorNames.length;
  useEffect(() => {
    if (allRef.current)
      allRef.current.indeterminate = selected.length > 0 && !all;
  }, [step, selected, all]);
  useEffect(() => {
    if (!shouldFocus.current) return;
    if (step === "email") emailRef.current?.focus();
    else headingRef.current?.focus();
    shouldFocus.current = false;
  }, [step]);
  function changeStep(next: typeof step) {
    shouldFocus.current = true;
    setError("");
    setStep(next);
  }
  function toggle(value: string) {
    setError("");
    setSelected((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value],
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "email") {
      setEmail(email.trim());
      changeStep("categories");
      return;
    }
    if (step !== "categories" || pending.current) return;
    if (selected.length === 0) {
      setError(t("selectSector"));
      allRef.current?.focus();
      return;
    }
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const data = await requestSubscription(
        email,
        all ? [] : sectorNames.filter((name) => selected.includes(name)),
        t("sendError"),
      );
      setReceipt(data.message);
      changeStep("sent");
    } catch (error) {
      setError(apiMessage(error, t("networkError")));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  function reset() {
    setEmail("");
    setSelected([...sectorNames]);
    changeStep("email");
  }

  function toggleAll() {
    setError("");
    setSelected(all ? [] : [...sectorNames]);
  }

  return {
    step, email, setEmail, selected, all, busy, error, receipt,
    emailRef, headingRef, allRef, submit, changeStep, toggle, toggleAll, reset,
  };
}
