"use client";
import { Disclosure } from "@/components/ui/Disclosure";
import type { Publication } from "@/types/offers/contracts";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import { useErrorNotice } from "@/hooks/feedback/useErrorNotice";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Archive, ArchiveRestore, EyeOff } from "@/assets/icons";

import { HiddenInput, Form } from "@/components/ui/FormLayout";
import { changePublication, removeJob } from "../../actions";

export function PublicationActions({
  id,
  revision,
  publication,
}: {
  id: string;
  revision: number;
  publication: Publication;
}) {
  const t = useTranslations("adminOfferEditor.publication");
  const [error, action, pending] = useActionState(
    useErrorNotice(changePublication),
    "",
  );
  return (
    <Form action={action} className="flex flex-wrap items-center gap-2">
      <HiddenInput name="id" value={id} />
      <HiddenInput name="revision" value={revision} />
      {publication === "archived" ? (
        <>
          <HiddenInput name="from" value="archive" />
          <Button
            variant="secondary"
            name="publication"
            value="draft"
            disabled={pending}
          >
            <ArchiveRestore size={16} aria-hidden />
            {t("restore")}
          </Button>
        </>
      ) : (
        <>
          {publication === "published" && (
            <Button
              variant="secondary"
              name="publication"
              value="draft"
              disabled={pending}
            >
              <EyeOff size={16} aria-hidden />
              {t("withdraw")}
            </Button>
          )}
          <Button
            variant="secondary"
            name="publication"
            value="archived"
            disabled={pending}
          >
            <Archive size={16} aria-hidden />
            {t("archive")}
          </Button>
        </>
      )}
      {error && (
        <Paragraph role="alert" variant="small" tone="danger" className="w-full">
          {error}
        </Paragraph>
      )}
    </Form>
  );
}
export function DeleteOffer({
  id,
  revision,
}: {
  id: string;
  revision: number;
}) {
  const t = useTranslations("adminOfferEditor.publication");
  const [error, action, pending] = useActionState(
    useErrorNotice(removeJob),
    "",
  );
  return (
    <Disclosure
      variant="plain"
      className="mt-8 border-t border-line pt-4 text-sm"
      summaryClassName="w-fit text-slate-700 underline"
      summary={t("deleteSummary")}
    >
      <Form action={action} className="mt-3 grid justify-items-start gap-3">
        <HiddenInput name="id" value={id} />
        <HiddenInput name="revision" value={revision} />
        <Label variant="choice">
          <ChoiceInput required name="confirmar" value="si" />
          {t("deleteConfirmation")}
        </Label>
        <Button
          variant="custom"
          className="rounded-lg border border-red-700 px-3 py-2 font-semibold text-red-800"
          disabled={pending}
        >
          {t("delete")}
        </Button>
        {error && (
          <Paragraph tone="danger" role="alert">
            {error}
          </Paragraph>
        )}
      </Form>
    </Disclosure>
  );
}
