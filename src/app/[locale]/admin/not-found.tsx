import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";

export default async function AdminNotFound() {
  const t = await getTranslations("adminErrors");
  return (
    <section
      className="mx-auto max-w-lg px-4 py-10"
      aria-labelledby="admin-not-found-title"
    >
      <Card as="div" className="grid gap-4 p-5">
        <Heading as="h1" id="admin-not-found-title">
          {t("pageNotFound")}
        </Heading>
        <Paragraph>{t("pageNotFoundHelp")}</Paragraph>
        <Link variant="primary" className="justify-self-start" href="/admin">
          {t("backToPanel")}
        </Link>
      </Card>
    </section>
  );
}
