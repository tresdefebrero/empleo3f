import { ProposalTextField } from "@/components/proposals/ProposalTextField";
import { Input, Switch } from "@/components/ui/Controls";
import { Fieldset, FormGrid } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { SelectInput } from "@/components/ui/SelectInput";
import { quickRequirements, proposalLocations, remoteLocation } from "@/constants/proposals";
import type { ProposalType } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ScreeningQuestionEditor } from "../screening-question-editor";
import { ProposalChoiceGroup } from "./ProposalChoiceGroup";
import { SkillAvailability } from "../skill-availability";

function JobLocationFields() {
  const t = useTranslations("proposalForm");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  return (
    <>
      <div data-help="location">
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
      </div>
      {location && location !== remoteLocation && (
        <div data-help="location">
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
    </>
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
      {isJob ? (
        <FormGrid>
          <ProposalTextField name="title" label={t("jobTitle")} />
          <ProposalTextField name="organization" label={t("organization")} autoComplete="organization" />
        </FormGrid>
      ) : (
        <ProposalTextField name="title" label={t("skillTitle")} />
      )}
      <ProposalTextField
        name="description"
        label={isJob ? t("jobDescription") : t("skillDescription")}
        hint={isJob ? t("jobDescriptionHint") : t("skillDescriptionHint")}
        multiline
        maxLength={5000}
      />
      <FormGrid>
        {isJob ? (
          <JobLocationFields />
        ) : (
          <ProposalTextField name="audience" label={t("audience")} maxLength={1000} />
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
      </FormGrid>
      {isJob ? (
        <>
          <ProposalChoiceGroup
            name="quickRequirements"
            legend={t("quickRequirements")}
            optionalLabel={t("optional")}
            dataHelp="quickRequirements"
            options={quickRequirements.map(value => ({ value, label: value }))}
          />
          <ProposalTextField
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
            <FormGrid>
              <Toggle name="cudOutreach" label={t("cudOutreach")} />
              <Toggle name="offersAdjustments" label={t("offersAdjustments")} />
            </FormGrid>
          </Fieldset>
        </>
      ) : (
        <SkillAvailability />
      )}
    </Fieldset>
  );
}
