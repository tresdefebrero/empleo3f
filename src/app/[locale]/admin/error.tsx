"use client";
import { PageContainer } from "@/components/ui/PageContainer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Controls";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

export default function AdminError({ retry }: { retry: () => void }) {
  const t = useTranslations("adminErrors");
  return (
    <PageContainer as="main" variant="message">
      <Card variant="feedback" aria-labelledby="admin-error-title">
        <Heading as="h1" variant="card" id="admin-error-title">
          {t("pageFailed")}
        </Heading>
        <Paragraph role="alert">{t("pageFailedHelp")}</Paragraph>
        <Button className="justify-self-start" type="button" onClick={retry}>
          {t("retry")}
        </Button>
      </Card>
    </PageContainer>
  );
}
