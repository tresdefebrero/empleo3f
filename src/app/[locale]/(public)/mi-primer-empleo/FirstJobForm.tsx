"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ProposalReceipt } from "@/components/proposals/ProposalReceipt";
import { ProposalTextField } from "@/components/proposals/ProposalTextField";
import { Button } from "@/components/ui/Controls";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import { Fieldset, Form } from "@/components/ui/FormLayout";
import { Legend } from "@/components/ui/Label";
import { SelectInput } from "@/components/ui/SelectInput";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { firstJobIndustries, firstJobLocalities, firstJobProfiles } from "@/constants/employers/first-job";
import { useProposalForm } from "@/hooks/proposals/useProposalForm";

export function FirstJobForm() {
  const t = useTranslations("firstJob");
  const proposal = useTranslations("proposalForm");
  const { error, receipt, sending, submit } = useProposalForm("primer-empleo");
  const [industry, setIndustry] = useState("");
  const [profile, setProfile] = useState("");

  if (receipt) return <ProposalReceipt receipt={receipt} className="p-5 sm:p-7" />;

  return (
    <Form variant="surface" className="grid gap-6 p-5 sm:p-7" onSubmit={submit} aria-busy={sending}>
      <div>
        <Heading as="h2" variant="subsection">{t("formTitle")}</Heading>
        <Paragraph variant="small" tone="secondary" className="mt-2">{t("privacy")}</Paragraph>
      </div>
      <Fieldset disabled={sending} className="space-y-4">
        <Legend variant="emphasized">{t("company")}</Legend>
        <ProposalTextField name="organization" label={t("organization")} autoComplete="organization" />
        <SelectInput name="location" label={t("location")} required autocomplete
          options={firstJobLocalities.map(value => ({ value, label: t(`localities.${value}`) }))} />
        <SelectInput name="industry" label={t("industry")} required value={industry} onChange={setIndustry}
          options={firstJobIndustries.map(value => ({ value, label: t(`industries.${value}`) }))} />
        {industry === "other" && <ProposalTextField name="otherIndustry" label={t("otherIndustry")} />}
      </Fieldset>
      <Fieldset disabled={sending} className="space-y-4">
        <Legend variant="emphasized">{t("practice")}</Legend>
        <SelectInput name="technicalProfile" label={t("profile")} required value={profile} onChange={setProfile}
          options={firstJobProfiles.map(value => ({ value, label: t(`profiles.${value}`) }))} />
        {profile === "other" && <ProposalTextField name="otherTechnicalProfile" label={t("otherProfile")} />}
      </Fieldset>
      <Fieldset disabled={sending} className="space-y-4">
        <Legend variant="emphasized">{proposal("contact")}</Legend>
        <ProposalTextField name="contactName" label={t("contactName")} hint={t("contactHint")} />
        <ProposalTextField name="contactEmail" label={proposal("contactEmail")} type="email" autoComplete="email" maxLength={254} />
        <ProposalTextField name="contactPhone" label={proposal("contactPhone")} hint={proposal("contactPhoneHint")} type="tel" autoComplete="tel" maxLength={80} />
      </Fieldset>
      <FormErrorMessage message={error} />
      <Button type="submit" disabled={sending}>{sending ? proposal("sending") : t("submit")}</Button>
    </Form>
  );
}
