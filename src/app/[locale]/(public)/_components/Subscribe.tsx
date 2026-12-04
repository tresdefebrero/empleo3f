"use client";
import { useHomeSectionScroll } from "@/hooks/navigation/useHomeSectionScroll";
import { homeSections } from "@/constants/home-sections";
import { useSubscriptionForm } from "@/hooks/subscriptions/useSubscriptionForm";
import { Fieldset, Form } from "@/components/ui/FormLayout";
import { Card } from "@/components/ui/Card";
import { Label, Legend } from "@/components/ui/Label";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input } from "@/components/ui/Controls";

import { sectorNames } from "@/constants/job-sectors";
import { ArrowLeft, ArrowRight } from "@/assets/icons";
import { useId } from "react";

import { PageContainer } from "@/components/ui/PageContainer";

export default function Subscribe() {
  useHomeSectionScroll(homeSections.alerts);
  const t = useTranslations("subscription");
  const emailId = useId();
  const {
    step, email, setEmail, selected, all, busy, error, receipt,
    emailRef, headingRef, allRef, submit, changeStep, toggle, toggleAll, reset,
  } = useSubscriptionForm();
  return (
    <PageContainer
      as="section"
      constrained={false}
      id={homeSections.alerts}
      className="bg-aqua py-7 text-navy sm:py-10"
    >
      <PageContainer className="grid items-start gap-5 lg:grid-cols-2 lg:gap-12">
        <header>
          <Heading
            as="h2"
            variant="subsection"
            weight="bold"
          >
            {t("title")}
          </Heading>
          <Paragraph variant="small" className="mt-2 max-w-[44ch]">
            {t("intro")}
          </Paragraph>
        </header>
        {step === "sent" ? (
          <Card as="div" variant="plain" className="min-w-0">
            <Heading as="h3" tabIndex={-1} ref={headingRef} variant="card">
              {t("received")}
            </Heading>
            <Paragraph variant="small" className="mt-2">
              {receipt}
            </Paragraph>
            <Button
              variant="custom"
              type="button"
              className="mt-3 text-sm font-semibold underline"
              onClick={reset}
            >
              {t("otherEmail")}
            </Button>
          </Card>
        ) : (
          <Form
            onSubmit={submit}
            aria-busy={busy}
            variant="plain"
            className="min-w-0"
          >
            <Paragraph variant="caption" weight="semibold" className="mb-2">
              {t("step", { step: step === "email" ? 1 : 2, total: 2 })}
            </Paragraph>
            {step === "email" ? (
              <>
                <Label
                  htmlFor={emailId}
                  className="mb-2 block text-sm font-semibold"
                >
                  {t("email")}
                </Label>
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-0">
                  <Input
                    variant="custom"
                    ref={emailRef}
                    id={emailId}
                    className="min-h-11 min-w-0 flex-1 rounded-sm border border-[#889da8] bg-white px-3 text-base text-ink sm:rounded-r-none"
                    placeholder={t("emailExample")}
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Button
                    variant="filled"
                    type="submit"
                    className="sm:rounded-l-none"
                  >
                    {t("next")} <ArrowRight size={17} aria-hidden />
                  </Button>
                </div>
                <Paragraph variant="caption" className="mt-2">
                  {t("nextHint")}
                </Paragraph>
              </>
            ) : (
              <>
                <Heading
                  as="h3"
                  ref={headingRef}
                  tabIndex={-1}
                  variant="card"
                >
                  {t("chooseSectors")}
                </Heading>
                <Paragraph variant="small" className="mt-1 break-words">
                  {t.rich("forEmail", {
                    email,
                    strong: (text) => <strong>{text}</strong>,
                  })}
                </Paragraph>
                <Fieldset disabled={busy} className="mt-3">
                  <Legend variant="hidden">{t("sectorLegend")}</Legend>
                  <Label className="mb-2 flex min-h-10 cursor-pointer items-center gap-2 border-b border-navy/20 pb-2 font-semibold">
                    <ChoiceInput
                      ref={allRef}
                      checked={all}
                      onChange={toggleAll}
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
                </Fieldset>
                <Paragraph variant="caption" className="my-3">
                  {t("confirmationHint")}
                </Paragraph>
                {error && (
                  <Paragraph
                    role="alert"
                    variant="small"
                    tone="danger"
                    className="mb-3 rounded bg-white px-3 py-2"
                  >
                    {error}
                  </Paragraph>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="custom"
                    type="button"
                    className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold underline"
                    disabled={busy}
                    onClick={() => changeStep("email")}
                  >
                    <ArrowLeft size={16} aria-hidden />
                    {t("back")}
                  </Button>
                  <Button variant="filled" type="submit" disabled={busy}>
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
