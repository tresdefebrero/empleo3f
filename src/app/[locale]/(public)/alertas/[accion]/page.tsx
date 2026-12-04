import { Card } from "@/components/ui/Card";
import { Form } from "@/components/ui/FormLayout";
import { alertStatuses } from "@/constants/subscriptions";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Controls";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { notFound } from "next/navigation";

import { alertsHref } from "@/constants/home-sections";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations({
    locale: (await params).locale,
    namespace: "seo.private",
  });
  return {
    title: t("manageAlerts"),
    referrer: "no-referrer",
  } as const;
}

export default async function ManageAlert({
  params,
  searchParams,
}: {
  params: Promise<{ accion: string; locale: string }>;
  searchParams: Promise<{ token?: string; estado?: string; ejemplo?: string }>;
}) {
  const { accion, locale } = await params;
  if (accion !== "baja" && accion !== "confirmar") notFound();
  const { token, estado, ejemplo } = await searchParams;
  const preview = accion === "baja" && ejemplo === "1" && !token;
  const [t, alerts] = await Promise.all([
    getTranslations({ locale, namespace: "manageAlerts" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  const status = alertStatuses.find((known) => known === estado);
  const message = status ? t(`status.${status}`) : undefined;
  const actionLabel = t(`actions.${accion}`);
  const valid = typeof token === "string" && /^[0-9a-f]{64}$/.test(token);
  return (
    <Card as="main" variant="confirmation">
      <PublicBreadcrumbs
        schema={false}
        items={[
          { name: alerts("alerts"), path: alertsHref },
          { name: actionLabel, path: "/alertas/" + accion },
        ]}
      />
      <Heading as="h1" variant="section" tone="brand" weight="regular" className="mb-6">
        {accion === "baja" && estado === "baja"
          ? t("unsubscribeConfirmed")
          : actionLabel}
      </Heading>
      {preview ? (
        <Paragraph>{t("preview")}</Paragraph>
      ) : message || !valid ? (
        <Paragraph role="status">{message ?? t("status.invalido")}</Paragraph>
      ) : (
        <Form
          action={"/api/suscripciones/" + accion + "?token=" + token}
          method="post"
        >
          {accion === "baja" && (
            <Paragraph className="mb-5">{t("cancelPrompt")}</Paragraph>
          )}
          <Button type="submit">
            {accion === "baja" ? t("confirmCancellation") : actionLabel}
          </Button>
        </Form>
      )}
      <Link
        href={alertsHref}
        className="mt-6 inline-block text-sm font-semibold text-navy underline"
      >
        {t("back")}
      </Link>
    </Card>
  );
}
