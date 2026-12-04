"use client";
import type { CvFieldHintVariant } from "@/types/cv/field-hint";
import type { CvGoal } from "@/types/cv/guide";
import { Card } from "@/components/ui/Card";
import { Fieldset, Form } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { cvAssistantProviders, cvGoals, cvGuideSteps, cvProfileFields } from "@/constants/cv/guide";
import { CvFieldHint } from "./CvFieldHint";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input, Textarea } from "@/components/ui/Controls";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pencil,
} from "@/assets/icons";

import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { cvPrompt } from "@/lib/cv/cv-guidance";
import { prefersReducedMotion } from "@/lib/browser/motion-preference";

function StepProgress({ step }: { step: number }) {
  const t = useTranslations("cvGuide");
  return (
    <ol
      aria-label={t("progress")}
      className="mb-6 grid grid-cols-3 gap-2 sm:gap-4"
    >
      {cvGuideSteps.map((key, index) => (
        <li
          key={key}
          aria-current={index === step ? "step" : undefined}
          className={
            "flex items-center gap-1.5 border-b-[3px] pb-2 text-xs sm:gap-2 sm:text-sm " +
            (index === step
              ? "border-blue font-bold text-navy"
              : index < step
                ? "border-teal-600 text-navy"
                : "border-line text-slate-600")
          }
        >
          <span
            aria-hidden
            className={
              "grid size-6 shrink-0 place-items-center rounded-full " +
              (index === step
                ? "bg-navy text-white"
                : index < step
                  ? "bg-mint text-navy"
                  : "bg-paper")
            }
          >
            {index < step ? (
              <Check size={14} />
            ) : index === 2 ? (
              <Copy size={13} />
            ) : (
              index + 1
            )}
          </span>
          {t(`steps.${key}.short`)}
        </li>
      ))}
    </ol>
  );
}

function FieldRow({
  children,
  id,
  hint,
  example,
  art,
  active,
  onActive,
  row,
}: {
  children: ReactNode;
  id: string;
  hint: string;
  example: string;
  art: CvFieldHintVariant;
  active: string;
  onActive: (id: string) => void;
  row: number;
}) {
  return (
    <div className="min-w-0 md:contents">
      <div
        className={
          "min-w-0 md:col-start-1 " +
          ["md:row-start-1", "md:row-start-2", "md:row-start-3"][row]
        }
        onFocusCapture={() => onActive(id)}
      >
        {children}
      </div>
      <CvFieldHint
        id={id}
        hidden={active !== id}
        variant={art}
        hint={hint}
        example={example}
      />
    </div>
  );
}

export function CvGuide({ initialJob }: { initialJob: string }) {
  const t = useTranslations("cvGuide");
  const promptCopy = useTranslations("cvPrompt");
  const [step, setStep] = useState(0),
    [active, setActive] = useState("cv-ayuda-objetivo"),
    [goal, setGoal] = useState<CvGoal>("crear"),
    [job, setJob] = useState(initialJob);
  const [profile, setProfile] = useState({
      experience: "",
      studies: "",
      interests: "",
    }),
    [notice, setNotice] = useState<"copied" | "manual" | "">("");
  const heading = useRef<HTMLHeadingElement>(null),
    panel = useRef<HTMLDivElement>(null),
    direction = useRef(1),
    output = useRef<HTMLTextAreaElement>(null),
    navigated = useRef(false);
  const prompt = cvPrompt(
    promptCopy,
    goal,
    job,
    profile.experience,
    profile.studies,
    profile.interests,
  );
  function move(next: number) {
    navigated.current = true;
    direction.current = next > step ? 1 : -1;
    setNotice("");
    setActive(next === 0 ? "cv-ayuda-objetivo" : "ayuda-cv-experience");
    setStep(next);
  }
  useEffect(() => {
    if (!navigated.current) return;
    heading.current?.focus();
    if (prefersReducedMotion()) return;
    const offset = 9 * direction.current;
    const start = window.matchMedia("(min-width: 48rem)").matches
      ? `translateX(${offset}px)`
      : `translateY(${offset}px)`;
    const animation = panel.current?.animate(
      [
        { opacity: 0.55, transform: start },
        { opacity: 1, transform: "none" },
      ],
      { duration: 180, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [step]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice("copied");
    } catch {
      output.current?.focus();
      output.current?.select();
      setNotice("manual");
    }
  }
  return (
    <Card
      variant="clipped"
      id="generador-cv"
      aria-labelledby="generador-cv-title"
      className="scroll-mt-6 text-navy"
    >
      <header className="flex items-center justify-between gap-3 border-b border-teal-200 bg-mint p-5 sm:gap-6 sm:p-7">
        <div className="min-w-0">
          <Heading
            as="h2"
            id="generador-cv-title"
            variant="subsection"
          >
            {t("title")}
          </Heading>
          <Paragraph variant="reading" className="mt-2 max-w-prose">
            {t("intro")}
          </Paragraph>
        </div>
        <HelpIllustration kind="cv" className="!w-16 sm:!w-28" />
      </header>
      <div className="p-4 sm:p-7">
        <StepProgress step={step} />
        <div ref={panel} key={step}>
          <Heading
            as="h3"
            tabIndex={-1}
            ref={heading}
            variant="card"
            className="mb-4 scroll-mt-5"
          >
            <span className="sr-only">
              {step < 2
                ? t("stepAnnouncement", { step: step + 1 })
                : t("resultAnnouncement")}{" "}
            </span>
            {t(`steps.${cvGuideSteps[step]}.title`)}
          </Heading>
          {step < 2 ? (
            <Form
              onSubmit={(e) => {
                e.preventDefault();
                move(step + 1);
              }}
            >
              <Paragraph variant="small" tone="secondary" className="mb-5 max-w-prose">
                {t("privacy")}
              </Paragraph>
              <div className="grid gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-7">
                {step === 0 ? (
                  <>
                    <FieldRow
                      active={active}
                      onActive={setActive}
                      row={0}
                      art="cv"
                      id="cv-ayuda-objetivo"
                      hint={t(`goals.${goal}.hint`)}
                      example={t(`goals.${goal}.example`)}
                    >
                      <Fieldset aria-describedby="cv-ayuda-objetivo">
                        <Legend variant="uppercase">{t("goalQuestion")}</Legend>
                        <div className="mt-2 grid gap-1">
                          {cvGoals.map((key) => (
                            <Label
                              key={key}
                              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-line px-3 py-2 has-checked:border-blue has-checked:bg-mint/60 motion-safe:transition-colors"
                            >
                              <ChoiceInput
                                type="radio"
                                name="objetivo-cv"
                                checked={goal === key}
                                onChange={() => setGoal(key)}
                              />
                              {t(`goals.${key}.title`)}
                            </Label>
                          ))}
                        </div>
                      </Fieldset>
                    </FieldRow>
                    <FieldRow
                      active={active}
                      onActive={setActive}
                      row={1}
                      art="search"
                      id="cv-ayuda-puesto"
                      hint={t("job.hint")}
                      example={t("job.example")}
                    >
                      <Label variant="uppercase" htmlFor="cv-puesto">
                        {t("optionalField", { field: t("job.title") })}
                      </Label>
                      <Input
                        id="cv-puesto"
                        aria-describedby="cv-ayuda-puesto"
                        className="mt-2 w-full"
                        maxLength={180}
                        value={job}
                        onChange={(e) => setJob(e.target.value)}
                      />
                    </FieldRow>
                  </>
                ) : (
                  cvProfileFields.map((f, index) => (
                    <FieldRow
                      active={active}
                      onActive={setActive}
                      row={index}
                      key={f.key}
                      art={f.art}
                      id={"ayuda-cv-" + f.key}
                      hint={t(`background.${f.key}.hint`)}
                      example={t(`background.${f.key}.example`)}
                    >
                      <Label variant="uppercase" htmlFor={"cv-" + f.key}>
                        {t("optionalField", {
                          field: t(`background.${f.key}.title`),
                        })}
                      </Label>
                      <Textarea
                        id={"cv-" + f.key}
                        className="mt-2 w-full"
                        aria-describedby={"ayuda-cv-" + f.key}
                        rows={3}
                        maxLength={2500}
                        value={profile[f.key]}
                        onChange={(e) =>
                          setProfile({ ...profile, [f.key]: e.target.value })
                        }
                      />
                    </FieldRow>
                  ))
                )}
              </div>
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                {step === 1 && (
                  <Button
                    variant="secondary"
                    type="button"
                    className="mr-auto"
                    onClick={() => move(0)}
                  >
                    <ArrowLeft size={16} aria-hidden />
                    {t("back")}
                  </Button>
                )}
                <Button type="submit">
                  {step === 0 ? t("next") : t("generate")}
                  <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            </Form>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-lg border-l-4 border-teal-600 bg-mint p-3 sm:p-4">
                <HelpIllustration kind="assistant" className="!w-14 sm:!w-20" />
                <Paragraph variant="reading" tone="ink">{t("copyHint")}</Paragraph>
              </div>
              <Label
                variant="uppercase"
                className="mt-4"
                htmlFor="cv-instruccion"
              >
                {t("copyLabel")}
              </Label>
              <Textarea
                id="cv-instruccion"
                ref={output}
                readOnly
                rows={10}
                className="mt-2 w-full resize-y bg-paper leading-relaxed"
                value={prompt}
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <Button type="button" onClick={copy}>
                  {notice === "copied" ? (
                    <Check size={16} aria-hidden />
                  ) : (
                    <Copy size={16} aria-hidden />
                  )}
                  {notice === "copied" ? t("copied") : t("copy")}
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => move(1)}
                >
                  <Pencil size={16} aria-hidden />
                  {t("edit")}
                </Button>
              </div>
              <Paragraph
                role="status"
                variant="small"
                tone="brand"
                weight="medium"
                className={
                  notice
                    ? "mt-3 rounded-lg bg-mint px-4 py-3 motion-safe:animate-portal-enter"
                    : "sr-only"
                }
              >
                {notice === "copied"
                  ? t("copiedHint")
                  : notice === "manual"
                    ? t("manualCopy")
                    : ""}
              </Paragraph>
              <div className="mt-6 border-t border-line pt-4">
                <Paragraph variant="small" className="max-w-prose">
                  {t("reviewHint")}
                </Paragraph>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  {cvAssistantProviders.map(({ name, href }) => (
                    <Link
                      navigation="native"
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="inline"
                      className="inline-flex min-h-11 items-center gap-1"
                    >
                      {name}
                      <ExternalLink aria-hidden size={14} />
                      <span className="sr-only"> {t("newTab")}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
