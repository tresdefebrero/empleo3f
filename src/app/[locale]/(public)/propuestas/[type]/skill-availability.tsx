import { Fieldset } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { timeSlots, workSchedules } from "@/constants/proposals";

import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { ChoiceInput, Input } from "@/components/ui/Controls";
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
      <Fieldset>
        <Legend className="mb-2 text-sm font-semibold text-navy">
          {t("schedule")}
        </Legend>
        <div className="flex flex-wrap gap-2">
          {[
            ...workSchedules.map((value) => ({ value, label: value })),
            { value: "", label: t("unspecified") },
          ].map(({ value, label }) => (
            <Label variant="option" key={value}>
              <ChoiceInput type="radio" name="workSchedule" value={value} />
              {label}
            </Label>
          ))}
        </div>
      </Fieldset>
      <Fieldset>
        <Legend className="mb-2 text-sm font-semibold text-navy">
          {t("timeSlots")}
        </Legend>
        <div className="flex flex-wrap gap-2">
          {timeSlots.map((slot) => (
            <Label variant="option" key={slot}>
              <ChoiceInput name="timeSlots" value={slot} />
              {slot}
            </Label>
          ))}
        </div>
      </Fieldset>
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
