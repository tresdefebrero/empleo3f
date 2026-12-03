"use client";
import { apiMessage, fetchJson, jsonBody } from "@/lib/api/client";
import { proposalSchema } from "@/schemas/proposals/submission";
import { proposalReceipt } from "@/schemas/proposals/receipt";
import { Card } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { Form } from "@/components/ui/FormLayout";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import {
  Button,
  ChoiceInput,
  Input,
  Switch,
  Textarea,
} from "@/components/ui/Controls";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  quickRequirements,
  proposalLocations,
  remoteLocation,
} from "@/constants/proposals";
import { CheckCircle2 } from "@/assets/icons";

import { SkillAvailability } from "./skill-availability";
import { ScreeningQuestionEditor } from "./screening-question-editor";
import {
  JobProposalHelp,
  topicFromTarget,
  type HelpTopic,
} from "./job-proposal-help";
import { applicationFieldError } from "@/lib/applications/application-validation";

import { SelectInput } from "@/components/ui/ApplicationInputs";

function JobLocationFields() {
  const t = useTranslations("proposalForm");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  return (
    <div data-help="location" className="space-y-4">
      <SelectInput
        id="location"
        name="location"
        label={t("workplace")}
        placeholder={t("workplacePlaceholder")}
        options={[
          ...proposalLocations,
          { value: remoteLocation, label: t("remoteLocation") },
        ]}
        required
        autocomplete
        value={location}
        onChange={(next) => {
          setLocation(next);
          if (next === remoteLocation) setAddress("");
        }}
      />
      {location && location !== remoteLocation && (
        <div>
          <Label variant="field" htmlFor="address">
            {t("address")} <span className="font-normal">{t("optional")}</span>
          </Label>
          <Input
            variant="rounded"
            id="address"
            name="address"
            type="text"
            autoComplete="street-address"
            maxLength={250}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className="mt-1.5"
          />
        </div>
      )}
    </div>
  );
}

type ProposalType = "empleo" | "habilidad";
type TextFieldProps = {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  maxLength?: number;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
};
function TextField({
  name,
  label,
  hint,
  optional,
  multiline,
  maxLength = 160,
  type = "text",
  autoComplete,
}: TextFieldProps) {
  const t = useTranslations("proposalForm");
  const input = {
    id: name,
    name,
    required: !optional,
    maxLength,
    autoComplete,
    "aria-describedby": hint ? name + "-hint" : undefined,
  };
  return (
    <div data-help={name.startsWith("contact") ? "contact" : name}>
      <Label variant="field" htmlFor={name}>
        {label}
        {optional && <span className="font-normal"> {t("optional")}</span>}
      </Label>
      {hint && (
        <Paragraph id={name + "-hint"} variant="muted" className="mt-1">
          {hint}
        </Paragraph>
      )}
      {multiline ? (
        <Textarea
          variant="rounded"
          {...input}
          rows={4}
          className="mt-1.5 min-h-24"
        />
      ) : (
        <Input variant="rounded" {...input} type={type} className="mt-1.5" />
      )}
    </div>
  );
}

function ChoiceGroup({
  name,
  legend,
  options,
}: {
  name: string;
  legend: string;
  options: readonly string[];
}) {
  const t = useTranslations("proposalForm");
  return (
    <fieldset data-help={name}>
      <legend className="mb-2 text-sm font-semibold text-navy">
        {legend} <span className="font-normal">{t("optional")}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Label
            key={option}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-navy has-checked:bg-mint"
          >
            <ChoiceInput name={name} value={option} />
            {option}
          </Label>
        ))}
      </div>
    </fieldset>
  );
}
function Toggle({ name, label }: { name: string; label: string }) {
  return (
    <Label className="flex cursor-pointer items-center justify-between gap-4 py-1 text-sm">
      {label}
      <Switch name={name} />
    </Label>
  );
}

export function ProposalForm({ type }: { type: ProposalType }) {
  const t = useTranslations("proposalForm");
  const isJob = type === "empleo";
  const [topic, setTopic] = useState<HelpTopic>("title");
  function pickHelp(target: EventTarget | null) {
    if (!isJob) return;
    const next = topicFromTarget(target);
    if (next) setTopic(next);
  }
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const [receipt, setReceipt] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false);
  const [error, setError] = useState("");
  const request = useRef({ fingerprint: "", id: "" });
  const success = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (receipt) success.current?.focus();
  }, [receipt]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (isJob && fields.get("location") === remoteLocation)
      fields.delete("address");
    if (!fields.get("workSchedule")) fields.delete("workSchedule");
    const data = {
      ...Object.fromEntries(
        Array.from(fields, ([name, value]) => [name, String(value).trim()]),
      ),
      ...(!isJob &&
        fields.has("timeSlots") && { timeSlots: fields.getAll("timeSlots") }),
      ...(isJob && {
        quickRequirements: fields.getAll("quickRequirements"),
        screeningQuestions: fields
          .getAll("screeningQuestions")
          .map((value) => String(value).trim()),
        cudOutreach: fields.has("cudOutreach"),
        offersAdjustments: fields.has("offersAdjustments"),
      }),
    };
    for (const item of form.elements) {
      if (
        (item instanceof HTMLInputElement ||
          item instanceof HTMLTextAreaElement) &&
        item.required &&
        !item.value.trim()
      ) {
        item.setCustomValidity(t("required"));
        item.reportValidity();
        item.setCustomValidity("");
        return;
      }
    }
    const phone = form.elements.namedItem("contactPhone");
    if (phone instanceof HTMLInputElement) {
      const message = applicationFieldError("tel", t("phone"), phone.value);
      if (message) {
        phone.setCustomValidity(message);
        phone.reportValidity();
        phone.setCustomValidity("");
        return;
      }
    }
    const fingerprint = JSON.stringify(data);
    if (request.current.fingerprint !== fingerprint)
      request.current = { fingerprint, id: crypto.randomUUID() };
    lock.current = true;
    setSending(true);
    setError("");
    try {
      const payload = proposalSchema.safeParse({
        ...data,
        type,
        requestId: request.current.id,
      });
      if (!payload.success) {
        setError(t("invalidFields"));
        return;
      }
      const result = await fetchJson(
        "/api/propuestas",
        {
          method: "POST",
          ...jsonBody(payload.data),
        },
        proposalReceipt,
        t("failed"),
      );
      setAlreadyConfirmed(result.status === "confirmed");
      setConfirmationEmail(String(fields.get("contactEmail") ?? "").trim());
      setReceipt(result.id);
    } catch (error) {
      setError(apiMessage(error, t("uncertain")));
    } finally {
      lock.current = false;
      setSending(false);
    }
  }
  const frame = "p-5 sm:p-7 lg:col-start-1 lg:row-start-1";
  if (receipt)
    return (
      <Card className={frame}>
        <CheckCircle2 aria-hidden size={32} className="mb-3 text-navy" />
        <Heading
          as="h2"
          tabIndex={-1}
          ref={success}
          variant="subsection"
          className="text-navy"
        >
          {alreadyConfirmed ? t("alreadyConfirmed") : t("confirm")}
        </Heading>
        {alreadyConfirmed ? (
          <Paragraph className="mt-3">{t("confirmedHint")}</Paragraph>
        ) : (
          <Paragraph className="mt-3">
            {t.rich("confirmationHint", {
              address: confirmationEmail,
              email: (text) => <strong className="break-all">{text}</strong>,
            })}
          </Paragraph>
        )}
        <Paragraph className="mt-3 text-sm break-all">
          {t.rich("reference", {
            id: receipt,
            strong: (text) => <strong>{text}</strong>,
          })}
        </Paragraph>
        <Link
          href="/"
          className="mt-5 inline-block font-semibold text-navy underline"
        >
          {t("back")}
        </Link>
      </Card>
    );
  return (
    <>
      <Form
        onSubmit={submit}
        aria-busy={sending}
        onFocus={(event) => pickHelp(event.target)}
        onPointerOver={(event) => {
          if (event.pointerType !== "touch") pickHelp(event.target);
        }}
        variant="surface"
        className={frame}
      >
        <Paragraph variant="detail" className="mb-4">
          {t("privacy")}
        </Paragraph>
        <fieldset disabled={sending} className="space-y-4">
          <legend className="text-xl font-semibold text-navy">
            {isJob ? t("jobDetails") : t("proposalDetails")}
          </legend>
          <TextField
            name="title"
            label={isJob ? t("jobTitle") : t("skillTitle")}
          />
          {isJob && (
            <TextField
              name="organization"
              label={t("organization")}
              autoComplete="organization"
            />
          )}
          <TextField
            name="description"
            label={isJob ? t("jobDescription") : t("skillDescription")}
            hint={isJob ? t("jobDescriptionHint") : t("skillDescriptionHint")}
            multiline
            maxLength={5000}
          />
          {isJob ? (
            <JobLocationFields />
          ) : (
            <TextField name="audience" label={t("audience")} maxLength={1000} />
          )}
          <div data-help="modality">
            <SelectInput
              id="modality"
              name="modality"
              label={isJob ? t("jobModality") : t("optionalModality")}
              required={isJob}
              options={["Presencial", "Remota", "Híbrida"].map((value) => ({
                value,
                label: t(`modality.${value}`),
              }))}
            />
          </div>
          {isJob ? (
            <>
              <ChoiceGroup
                name="quickRequirements"
                legend={t("quickRequirements")}
                options={quickRequirements}
              />
              <TextField
                name="requirements"
                label={t("requirements")}
                hint={t("requirementsHint")}
                multiline
                optional
                maxLength={5000}
              />
              <ScreeningQuestionEditor />
              <fieldset
                data-help="inclusion"
                className="grid gap-2 rounded-lg bg-mint px-4 pb-4"
              >
                <legend className="px-1 text-sm font-semibold text-navy">
                  {t("inclusion")}
                </legend>
                <Toggle name="cudOutreach" label={t("cudOutreach")} />
                <Toggle
                  name="offersAdjustments"
                  label={t("offersAdjustments")}
                />
              </fieldset>
            </>
          ) : (
            <SkillAvailability />
          )}
        </fieldset>
        <fieldset
          disabled={sending}
          className="mt-7 space-y-4 border-t border-line pt-3"
        >
          <legend className="pr-3 text-xl font-semibold text-navy">
            {t("contact")}
          </legend>
          <TextField
            name="contactName"
            label={t("contactName")}
            autoComplete="name"
          />
          <TextField
            name="contactEmail"
            label={t("contactEmail")}
            type="email"
            autoComplete="email"
            maxLength={254}
          />
          <TextField
            name="contactPhone"
            label={t("contactPhone")}
            type="tel"
            autoComplete="tel"
            hint={t("contactPhoneHint")}
            maxLength={80}
          />
        </fieldset>

        <Paragraph
          variant="supporting"
          className="mt-5 rounded-lg bg-mint p-3 text-navy"
        >
          {t("beforeSubmit")}
        </Paragraph>
        {error && (
          <Paragraph
            role="alert"
            variant="error"
            className="mt-3 rounded border border-red-200 bg-red-50 p-3"
          >
            {error}
          </Paragraph>
        )}
        <Button type="submit" disabled={sending} className="mt-4">
          {sending ? t("sending") : t("submit")}
        </Button>
      </Form>
      {isJob && <JobProposalHelp topic={topic} />}
    </>
  );
}
