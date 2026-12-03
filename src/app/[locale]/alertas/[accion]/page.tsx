import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Controls";
import { PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { sectionCopy } from "@/lib/localized-metadata";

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
const alertStatuses = [
  "sin-suscripcion",
  "invalido",
  "baja",
  "confirmada",
  "vencido",
] as const;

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
    sectionCopy("/alertas", locale),
  ]);
  const status = alertStatuses.find((known) => known === estado);
  const message = status ? t(`status.${status}`) : undefined;
  const actionLabel = t(`actions.${accion}`);
  const valid = typeof token === "string" && /^[0-9a-f]{64}$/.test(token);
  return (
    <main className="mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10">
      <PublicBreadcrumbs
        schema={false}
        items={[
          { name: alerts.title, path: "/alertas" },
          { name: actionLabel, path: "/alertas/" + accion },
        ]}
      />
      <h1 className="mb-6 text-3xl text-navy">
        {accion === "baja" && estado === "baja"
          ? t("unsubscribeConfirmed")
          : actionLabel}
      </h1>
      {preview ? (
        <p>{t("preview")}</p>
      ) : message || !valid ? (
        <p role="status">{message ?? t("status.invalido")}</p>
      ) : (
        <form
          action={"/api/suscripciones/" + accion + "?token=" + token}
          method="post"
        >
          {accion === "baja" && <p className="mb-5">{t("cancelPrompt")}</p>}
          <Button type="submit">
            {accion === "baja" ? t("confirmCancellation") : actionLabel}
          </Button>
        </form>
      )}
      <Link
        href="/alertas"
        className="mt-6 inline-block text-sm font-semibold text-navy underline"
      >
        {t("back")}
      </Link>
    </main>
  );
}
