"use client";
import { apiMessage, fetchJson, jsonBody } from "@/lib/api/client";
import { subscriptionReceipt, subscriptionRequest } from "@/schemas/api/public";
import { Form } from "@/components/ui/FormLayout";
import { Card } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input } from "@/components/ui/Controls";

import { sectorNames } from "@/constants/job-sectors";
import { ArrowLeft, ArrowRight, Mail } from "@/assets/icons";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { PageContainer } from "@/components/ui/PageContainer";

export default function Subscribe({ inline = false }: { inline?: boolean }) {
  const t = useTranslations("subscription");
  const section = useTranslations("seo.sections.alerts");
  const emailId = useId();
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
      const data = await fetchJson(
        "/api/suscripciones",
        {
          method: "POST",
          ...jsonBody(
            subscriptionRequest.parse({
              email,
              categories: all
                ? []
                : sectorNames.filter((name) => selected.includes(name)),
            }),
          ),
        },
        subscriptionReceipt,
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
  return (
    <PageContainer
      as="section"
      constrained={false}
      variant={inline ? "page" : "feature"}
      id={inline ? "suscripcion" : undefined}
      className={inline ? "bg-aqua py-7 text-navy sm:py-10" : undefined}
    >
      <PageContainer
        constrained={inline}
        className={
          inline ? "grid items-start gap-5 lg:grid-cols-2 lg:gap-12" : undefined
        }
      >
        <header>
          {!inline && <Mail size={30} className="mb-[0.7rem]" aria-hidden />}
          <Heading
            as={inline ? "h2" : "h1"}
            variant={inline ? "inherit" : "feature"}
            className={
              inline
                ? "text-2xl font-bold tracking-tight sm:text-3xl"
                : undefined
            }
          >
            {inline ? t("inlineTitle") : section("title")}
          </Heading>
          <Paragraph
            variant={inline ? "inherit" : "intro"}
            className={inline ? "mt-2 max-w-[44ch] text-sm" : undefined}
          >
            {t("intro")}
          </Paragraph>
        </header>
        {step === "sent" ? (
          <Card
            as="div"
            variant={inline ? "plain" : "feature"}
            className={inline ? "min-w-0" : undefined}
          >
            <Heading
              as={inline ? "h3" : "h2"}
              tabIndex={-1}
              ref={headingRef}
              variant="dialog"
            >
              {t("received")}
            </Heading>
            <Paragraph variant="supporting" className="mt-2">
              {receipt}
            </Paragraph>
            <Button
              variant="custom"
              type="button"
              className="mt-3 text-sm font-semibold underline"
              onClick={() => {
                setEmail("");
                setSelected([...sectorNames]);
                changeStep("email");
              }}
            >
              {t("otherEmail")}
            </Button>
          </Card>
        ) : (
          <Form
            onSubmit={submit}
            aria-busy={busy}
            variant={inline ? "plain" : "feature"}
            className={inline ? "min-w-0" : undefined}
          >
            <Paragraph className="mb-2 text-xs font-semibold tracking-wide">
              {t("step", { step: step === "email" ? 1 : 2, total: 2 })}
            </Paragraph>
            {step === "email" ? (
              <>
                <Label
                  htmlFor={emailId}
                  variant={inline ? "plain" : "uppercase"}
                  className={
                    inline ? "mb-2 block text-sm font-semibold" : undefined
                  }
                >
                  {t("email")}
                </Label>
                <div
                  className={
                    inline ? "flex flex-col gap-2 sm:flex-row sm:gap-0" : ""
                  }
                >
                  <Input
                    variant={inline ? "custom" : "standard"}
                    ref={emailRef}
                    id={emailId}
                    className={
                      inline
                        ? "min-h-11 min-w-0 flex-1 rounded-sm border border-[#889da8] bg-white px-3 text-base text-ink sm:rounded-r-none"
                        : "mt-2"
                    }
                    placeholder={t("emailExample")}
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {inline && (
                    <Button
                      variant="filled"
                      type="submit"
                      className="sm:rounded-l-none"
                    >
                      {t("next")} <ArrowRight size={17} aria-hidden />
                    </Button>
                  )}
                </div>
                <Paragraph
                  variant={inline ? "inherit" : "featureCopy"}
                  className={inline ? "mt-2 text-xs leading-normal" : undefined}
                >
                  {t("nextHint")}
                </Paragraph>
                {!inline && (
                  <Button type="submit">
                    {t("next")} <ArrowRight size={17} aria-hidden />
                  </Button>
                )}
              </>
            ) : (
              <>
                <Heading
                  as={inline ? "h3" : "h2"}
                  ref={headingRef}
                  tabIndex={-1}
                  variant="dialog"
                >
                  {t("chooseSectors")}
                </Heading>
                <Paragraph className="mt-1 text-sm break-words">
                  {t.rich("forEmail", {
                    email,
                    strong: (text) => <strong>{text}</strong>,
                  })}
                </Paragraph>
                <fieldset disabled={busy} className="mt-3">
                  <legend className="sr-only">{t("sectorLegend")}</legend>
                  <Label className="mb-2 flex min-h-10 cursor-pointer items-center gap-2 border-b border-navy/20 pb-2 font-semibold">
                    <ChoiceInput
                      ref={allRef}
                      checked={all}
                      onChange={() => {
                        setError("");
                        setSelected(all ? [] : [...sectorNames]);
                      }}
                    />
                    {t("allSectors")}
                  </Label>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    {sectorNames.map((name) => (
                      <Label
                        key={name}
                        className="flex min-h-10 cursor-pointer items-center gap-2 text-sm"
                      >
                        <ChoiceInput
                          checked={selected.includes(name)}
                          onChange={() => toggle(name)}
                        />
                        {name}
                      </Label>
                    ))}
                  </div>
                </fieldset>
                <Paragraph className="my-3 text-xs leading-relaxed">
                  {t("confirmationHint")}
                </Paragraph>
                {error && (
                  <Paragraph
                    role="alert"
                    variant="error"
                    className="mb-3 rounded bg-white px-3 py-2"
                  >
                    {error}
                  </Paragraph>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={inline ? "custom" : "secondary"}
                    type="button"
                    className={
                      inline
                        ? "inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold underline"
                        : undefined
                    }
                    disabled={busy}
                    onClick={() => changeStep("email")}
                  >
                    <ArrowLeft size={16} aria-hidden />
                    {t("back")}
                  </Button>
                  <Button
                    variant={inline ? "filled" : "primary"}
                    type="submit"
                    disabled={busy}
                  >
                    {busy ? t("sending") : t("submit")}{" "}
                    <ArrowRight size={16} aria-hidden />
                  </Button>
                </div>
              </>
            )}
          </Form>
        )}
      </PageContainer>
    </PageContainer>
  );
}
