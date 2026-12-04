import { PageContainer } from "@/components/ui/PageContainer";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";

export default async function AdminNotFound() {
  const t = await getTranslations("adminErrors");
  return (
    <PageContainer
      as="section"
      variant="message"
      aria-labelledby="admin-not-found-title"
    >
      <Card as="div" variant="feedback">
        <Heading as="h1" variant="card" id="admin-not-found-title">
          {t("pageNotFound")}
        </Heading>
        <Paragraph>{t("pageNotFoundHelp")}</Paragraph>
        <Link variant="primary" className="justify-self-start" href="/admin">
          {t("backToPanel")}
        </Link>
      </Card>
    </PageContainer>
  );
}
