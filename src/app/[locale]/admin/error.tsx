"use client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Controls";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

export default function AdminError({ retry }: { retry: () => void }) {
  const t = useTranslations("adminErrors");
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Card className="grid gap-4 p-5" aria-labelledby="admin-error-title">
        <Heading as="h1" id="admin-error-title">
          {t("pageFailed")}
        </Heading>
        <Paragraph role="alert">{t("pageFailedHelp")}</Paragraph>
        <Button className="justify-self-start" type="button" onClick={retry}>
          {t("retry")}
        </Button>
      </Card>
    </main>
  );
}
