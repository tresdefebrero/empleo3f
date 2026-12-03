"use client";
import type { ApplicantEmailProps, ApplicantRowProps } from "@/types/applications/applicant-actions";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { mediumArgentinaDateTime } from "@/constants/date-formats";

import { Link } from "@/components/ui/Link";
import { Paragraph } from "@/components/ui/Typography";
import { TableCell, TableHeader, TableRow } from "@/components/ui/DataTable";
import { Button, Input } from "@/components/ui/Controls";

import { ApplicationReview } from "@/components/applications/ApplicationReview";
import { useTranslations } from "next-intl";
import { useApplicantEmail } from "@/hooks/applications/useApplicantEmail";
import { useApplicantRowActions } from "@/hooks/applications/useApplicantRowActions";
import { useId, useState } from "react";
import { ActionTooltip } from "@/components/ui/ActionTooltip";

import { Download, LinkIcon, Mail, RotateCcw, UserMinus } from "@/assets/icons";

function displayDate(raw: string) {
  const date = new Date(
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)
      ? raw.replace(" ", "T") + "Z"
      : raw,
  );
  return Number.isNaN(date.valueOf())
    ? raw
    : mediumArgentinaDateTime.format(date);
}
function ApplicantEmail({ id, formId }: ApplicantEmailProps) {
  const copy = useTranslations("adminApplications");
  const { to, busy, result, error, send, changeRecipient } = useApplicantEmail(id);
  return (
    <Form
      id={formId}
      onSubmit={send}
      className="mt-2 grid gap-2 rounded-lg border border-line bg-paper p-3"
    >
      <Label className="text-sm font-semibold">
        {copy("row.recipient")}
        <Input
          variant="rounded"
          type="email"
          autoComplete="off"
          value={to}
          required
          disabled={busy}
          maxLength={254}
          onChange={(e) => changeRecipient(e.target.value)}
        />
      </Label>
      <Paragraph className="text-xs leading-relaxed text-slate-700">
        {copy("row.emailIncludes")}
      </Paragraph>
      <Button
        variant="filled"
        type="submit"
        disabled={busy || !!result}
        className="justify-self-start"
      >
        {copy(busy ? "row.sending" : "row.sendEmail")}
      </Button>
      {result && (
        <Paragraph role="status" className="text-sm text-navy">
          {result}
        </Paragraph>
      )}
      {error && (
        <Paragraph role="alert" variant="error">
          {error}
        </Paragraph>
      )}
    </Form>
  );
}
export function ApplicantRow({
  application,
  endpoint,
  shareRoute,
  highlight,
  rowRef,
  onChanged,
  onReviewed,
}: ApplicantRowProps) {
  const copy = useTranslations("adminApplications");
  const [emailOpen, setEmailOpen] = useState(false);
  const formId = useId();
  const { id, name, email, phone, createdAt, dismissed } = application;
  const { busy, feedback, share, error, change, copyLink } = useApplicantRowActions({
    id,
    name,
    dismissed,
    endpoint,
    shareRoute,
    onChanged,
  });
  return (
    <>
      <TableRow
        id={"postulante-" + id}
        ref={rowRef}
        className={highlight ? "bg-mint" : undefined}
      >
        <TableHeader scope="row" className="text-navy [overflow-wrap:anywhere]">
          {name}
        </TableHeader>
        <TableCell className="[overflow-wrap:anywhere]">
          {email || copy("unknown")}
          <br />
          {phone || copy("unknown")}
        </TableCell>
        <TableCell>
          <time dateTime={createdAt}>{displayDate(createdAt)}</time>
        </TableCell>
        <TableCell>
          <ApplicationReview
            compact
            id={id}
            name={name}
            dismissed={dismissed}
            reviewedAt={application.reviewedAt}
            onReviewed={onReviewed}
          />
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            <ActionTooltip label={copy(dismissed ? "row.restore" : "row.dismiss")}>
              <Button
                variant="square"
                type="button"
                onClick={change}
                aria-disabled={busy}
              >
                {dismissed ? (
                  <RotateCcw size={16} aria-hidden />
                ) : (
                  <UserMinus size={16} aria-hidden />
                )}
              </Button>
            </ActionTooltip>
            <ActionTooltip label={copy("row.copyLink")}>
              <Button variant="square" type="button" onClick={copyLink}>
                <LinkIcon size={16} aria-hidden />
              </Button>
            </ActionTooltip>
            <ActionTooltip label={copy("row.downloadPdf")}>
              <Link
                navigation="native"
                variant="square"
                href={
                  "/api/admin/postulaciones/" + encodeURIComponent(id) + "/pdf"
                }
                download
              >
                <Download size={16} aria-hidden />
              </Link>
            </ActionTooltip>
            <ActionTooltip label={copy("row.shareByEmail")}>
              <Button
                variant="square"
                type="button"
                aria-controls={formId}
                aria-expanded={emailOpen}
                onClick={() => setEmailOpen((v) => !v)}
              >
                <Mail size={16} aria-hidden />
              </Button>
            </ActionTooltip>
          </div>
        </TableCell>
      </TableRow>
      <TableRow hidden={!(emailOpen || feedback || share || error)}>
        <TableCell colSpan={5}>
          <div hidden={!emailOpen}>
            <ApplicantEmail id={id} formId={formId} />
          </div>
          {feedback && (
            <Paragraph role="status" className="mt-2 text-sm">
              {feedback}
            </Paragraph>
          )}
          {share && (
            <Label className="mt-2 block text-sm">
              {copy("row.shareLink")}
              <Input
                variant="rounded"
                readOnly
                value={share}
                onFocus={(e) => e.target.select()}
              />
            </Label>
          )}
          {error && (
            <Paragraph role="alert" variant="error" className="mt-2">
              {error}
            </Paragraph>
          )}
        </TableCell>
      </TableRow>
    </>
  );
}
