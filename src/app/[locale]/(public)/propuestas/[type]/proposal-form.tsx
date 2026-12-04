"use client";

import { Button } from "@/components/ui/Controls";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import { Form } from "@/components/ui/FormLayout";
import { Paragraph } from "@/components/ui/Typography";
import { useProposalForm } from "@/hooks/proposals/useProposalForm";
import type { HelpTopic, ProposalType } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ProposalContactFields } from "@/components/proposals/ProposalContactFields";
import { ProposalDetailsFields } from "./_components/ProposalFields";
import { ProposalReceipt } from "@/components/proposals/ProposalReceipt";
import { JobProposalHelp, topicFromTarget } from "./job-proposal-help";

export function ProposalForm({ type }: { type: ProposalType }) {
  const t = useTranslations("proposalForm");
  const { error, receipt, sending, submit } = useProposalForm(type);
  const [topic, setTopic] = useState<HelpTopic>("title");
  const isJob = type === "empleo";
  const frame = "p-5 sm:p-7 lg:col-start-1 lg:row-start-1";

  function pickHelp(target: EventTarget | null) {
    if (!isJob) return;
    const next = topicFromTarget(target);
    if (next) setTopic(next);
  }

  if (receipt)
    return <ProposalReceipt receipt={receipt} className={frame} />;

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
        <Paragraph variant="small" tone="secondary" className="mb-4">
          {t("privacy")}
        </Paragraph>
        <ProposalDetailsFields type={type} disabled={sending} />
        <ProposalContactFields disabled={sending} className="mt-7 border-t border-line pt-3" />
        <Paragraph variant="small" tone="brand" className="mt-5 rounded-lg bg-mint p-3">
          {t("beforeSubmit")}
        </Paragraph>
        <FormErrorMessage
          message={error}
          className="mt-3 rounded border border-red-200 bg-red-50 p-3"
        />
        <Button type="submit" disabled={sending} className="mt-4">
          {sending ? t("sending") : t("submit")}
        </Button>
      </Form>
      {isJob && <JobProposalHelp topic={topic} />}
    </>
  );
}
