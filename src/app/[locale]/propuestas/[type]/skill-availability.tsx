import { choice } from "@/constants/ui/proposal";
import { timeSlots, workSchedules } from "@/constants/proposals";

import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { ChoiceInput, Input } from "@/components/ui/Controls";
import { useState } from "react";

export function SkillAvailability() {
  const t = useTranslations("availability");
  const [hasChoice, setHasChoice] = useState(false);
  return (
    <fieldset
      className="space-y-4"
      onChange={(event) => {
        setHasChoice(
          Boolean(
            event.currentTarget.querySelector('input:checked:not([value=""])'),
          ),
        );
      }}
    >
      <legend className="text-sm font-semibold text-navy">
        {t("heading")}
      </legend>
      <Paragraph variant="muted">{t("hint")}</Paragraph>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">
          {t("schedule")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {[
            ...workSchedules.map((value) => ({ value, label: value })),
            { value: "", label: t("unspecified") },
          ].map(({ value, label }) => (
            <label key={value} className={choice}>
              <ChoiceInput type="radio" name="workSchedule" value={value} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">
          {t("timeSlots")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {timeSlots.map((slot) => (
            <label key={slot} className={choice}>
              <ChoiceInput name="timeSlots" value={slot} />
              {slot}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-semibold text-navy">
        {t("frequency")}
        <Input
          variant="rounded"
          name="availability"
          maxLength={1000}
          required={!hasChoice}
          placeholder={t("example")}
          className="mt-1.5"
        />
      </label>
    </fieldset>
  );
}
