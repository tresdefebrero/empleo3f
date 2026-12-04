import { useTranslations } from "next-intl";
import { Fieldset, FormGrid, FormGridItem } from "@/components/ui/FormLayout";
import { Legend } from "@/components/ui/Label";
import { ProposalTextField } from "./ProposalTextField";

export function ProposalContactFields({
  disabled,
  nameLabel,
  nameHint,
  className,
}: {
  disabled: boolean;
  nameLabel?: string;
  nameHint?: string;
  className?: string;
}) {
  const t = useTranslations("proposalForm");
  return (
    <Fieldset disabled={disabled} className={className}>
      <Legend variant="emphasized" className="mb-3 pr-3">{t("contact")}</Legend>
      <FormGrid>
        <FormGridItem full>
          <ProposalTextField name="contactName" label={nameLabel ?? t("contactName")}
            hint={nameHint} autoComplete={nameHint ? undefined : "name"} />
        </FormGridItem>
        <ProposalTextField name="contactEmail" label={t("contactEmail")} type="email" autoComplete="email" maxLength={254} />
        <ProposalTextField name="contactPhone" label={t("contactPhone")} type="tel" autoComplete="tel"
          hint={t("contactPhoneHint")} maxLength={80} />
      </FormGrid>
    </Fieldset>
  );
}
