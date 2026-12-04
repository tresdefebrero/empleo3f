import { CheckCircle2 } from "@/assets/icons";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import type { ProposalFormReceipt } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

export function ProposalReceipt({
  receipt,
  className,
}: {
  receipt: ProposalFormReceipt;
  className: string;
}) {
  const t = useTranslations("proposalForm");
  const success = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    success.current?.focus();
  }, []);

  return (
    <Card className={className}>
      <CheckCircle2 aria-hidden size={32} className="mb-3 text-navy" />
      <Heading
        as="h2"
        tabIndex={-1}
        ref={success}
        variant="subsection"
        tone="brand"
      >
        {receipt.confirmed ? t("alreadyConfirmed") : t("confirm")}
      </Heading>
      {receipt.confirmed ? (
        <Paragraph className="mt-3">{t("confirmedHint")}</Paragraph>
      ) : (
        <Paragraph className="mt-3">
          {t.rich("confirmationHint", {
            address: receipt.contactEmail,
            email: (text) => <strong className="break-all">{text}</strong>,
          })}
        </Paragraph>
      )}
      <Paragraph variant="small" className="mt-3 break-all">
        {t.rich("reference", {
          id: receipt.id,
          strong: (text) => <strong>{text}</strong>,
        })}
      </Paragraph>
      <Link
        href="/"
        className="mt-5 inline-block font-semibold text-navy underline"
      >
        {t("back")}
      </Link>
    </Card>
  );
}
