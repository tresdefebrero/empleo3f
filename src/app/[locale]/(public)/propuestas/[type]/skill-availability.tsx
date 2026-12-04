import { Fieldset, FormGrid } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { timeSlots, workSchedules } from "@/constants/proposals";

import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Controls";
import { ProposalChoiceGroup } from "./_components/ProposalChoiceGroup";
import { useState } from "react";

export function SkillAvailability() {
  const t = useTranslations("availability");
  const [hasChoice, setHasChoice] = useState(false);
  return (
    <Fieldset
      className="space-y-4"
      onChange={(event) => {
        setHasChoice(
          Boolean(
            event.currentTarget.querySelector('input:checked:not([value=""])'),
          ),
        );
      }}
    >
      <Legend className="text-sm font-semibold text-navy">
        {t("heading")}
      </Legend>
      <Paragraph variant="small" tone="muted">{t("hint")}</Paragraph>
      <FormGrid>
        <ProposalChoiceGroup
          name="workSchedule"
          legend={t("schedule")}
          type="radio"
          options={[
            ...workSchedules.map(value => ({ value, label: value })),
            { value: "", label: t("unspecified") },
          ]}
        />
        <ProposalChoiceGroup
          name="timeSlots"
          legend={t("timeSlots")}
          options={timeSlots.map(value => ({ value, label: value }))}
        />
      </FormGrid>
      <Label variant="field">
        {t("frequency")}
        <Input
          variant="rounded"
          name="availability"
          maxLength={1000}
          required={!hasChoice}
          placeholder={t("example")}
          className="mt-1.5"
        />
      </Label>
    </Fieldset>
  );
}
