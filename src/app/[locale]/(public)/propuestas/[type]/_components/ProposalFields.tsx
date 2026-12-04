import { ChoiceInput, Input, Switch, Textarea } from "@/components/ui/Controls";
import { Fieldset } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { SelectInput } from "@/components/ui/SelectInput";
import { Paragraph } from "@/components/ui/Typography";
import { quickRequirements, proposalLocations, remoteLocation } from "@/constants/proposals";
import type { ProposalType, TextFieldProps } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ScreeningQuestionEditor } from "../screening-question-editor";
import { SkillAvailability } from "../skill-availability";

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
        <Paragraph id={name + "-hint"} variant="small" tone="muted" className="mt-1">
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
    <Fieldset data-help={name}>
      <Legend className="mb-2 text-sm font-semibold text-navy">
        {legend} <span className="font-normal">{t("optional")}</span>
      </Legend>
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
    </Fieldset>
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

export function ProposalDetailsFields({
  type,
  disabled,
}: {
  type: ProposalType;
  disabled: boolean;
}) {
  const t = useTranslations("proposalForm");
  const isJob = type === "empleo";
  return (
    <Fieldset disabled={disabled} className="space-y-4">
      <Legend className="text-xl font-semibold text-navy">
        {isJob ? t("jobDetails") : t("proposalDetails")}
      </Legend>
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
          <Fieldset
            data-help="inclusion"
            className="grid gap-2 rounded-lg bg-mint px-4 pb-4"
          >
            <Legend className="px-1 text-sm font-semibold text-navy">
              {t("inclusion")}
            </Legend>
            <Toggle name="cudOutreach" label={t("cudOutreach")} />
            <Toggle
              name="offersAdjustments"
              label={t("offersAdjustments")}
            />
          </Fieldset>
        </>
      ) : (
        <SkillAvailability />
      )}
    </Fieldset>
  );
}

export function ProposalContactFields({ disabled }: { disabled: boolean }) {
  const t = useTranslations("proposalForm");
  return (
    <Fieldset
      disabled={disabled}
      className="mt-7 space-y-4 border-t border-line pt-3"
    >
      <Legend className="pr-3 text-xl font-semibold text-navy">
        {t("contact")}
      </Legend>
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
    </Fieldset>
  );
}
