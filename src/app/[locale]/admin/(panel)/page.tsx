import { Disclosure } from "@/components/ui/Disclosure";
import { Card } from "@/components/ui/Card";

import { Link } from "@/components/ui/Link";
import { TabNavigation } from "@/components/ui/TabNavigation";
import { Heading, Paragraph } from "@/components/ui/Typography";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  ClipboardList,
  Files,
  Plus,
  Search,
} from "@/assets/icons";
import { db } from "@/database/connection";
import { getTranslations } from "next-intl/server";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import { adminDashboard } from "@/services/admin/dashboard";

import { formatShortDay } from "@/utils/date/format";

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ dias?: string }>;
}) {
  const access = await requirePanelAccess();
  const viewer = access.mode === "viewer";
  const t = await getTranslations("adminDashboard");
  const value = (await searchParams).dias;
  const days = value === "7" ? 7 : value === "90" ? 90 : 30;
  const data = adminDashboard(db(), days, Date.now(), viewer);
  const peak = Math.max(1, ...data.daily.map((d) => d.count));
  const stats = [
    { label: t("jobs"), value: data.jobs, Icon: BriefcaseBusiness },
    { label: t("applications"), value: data.applications, Icon: Files },
    {
      label: t("proposals"),
      value: data.proposals,
      Icon: ClipboardList,
    },
  ];
  return (
    <div className="space-y-7 text-slate-800">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading as="h1" variant="section" tone="brand" weight="bold">
            {t("title")}
          </Heading>
          <Paragraph variant="small" tone="muted" className="mt-2">
            {t("open", { count: data.open })}
          </Paragraph>
        </div>
        <div
          role="group"
          aria-label={t("quickActions")}
          className="flex flex-wrap gap-2"
        >
          {!viewer && <Link href="/admin/ofertas/nueva" variant="actionPrimary">
            <Plus size={17} />
            {t("create")}
          </Link>}
          <Link href="/admin/postulaciones" variant="action">
            <Search size={17} />
            {t(viewer ? "viewApplications" : "searchApplications")}
          </Link>
        </div>
      </header>
      <Card variant="panel" aria-labelledby="pending">
        <Heading as="h2" id="pending" variant="small" tone="brand" weight="bold">
          {t("pending")}
        </Heading>
        <div className="mt-3 divide-y divide-line">
          {[
            {
              n: data.newApplications,
              label: t("newApplications"),
              href: viewer ? "/admin/postulaciones" : "/admin/postulaciones?estado=nuevas",
            },
            {
              n: data.pending,
              label: t("pendingProposals"),
              href: viewer ? "/admin/propuestas" : "/admin/propuestas?estado=pending",
            },
            {
              n: data.unverified,
              label: t("unverified"),
              href: "/admin/ofertas?estado=unverified",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-12 items-center gap-3 py-2 text-sm font-semibold text-navy hover:underline"
            >
              <span className="min-w-9 rounded-md bg-mint px-2 py-1 text-center tabular-nums">
                {item.n}
              </span>
              {item.label}
              <ArrowUpRight aria-hidden size={16} className="ml-auto" />
            </Link>
          ))}
        </div>
      </Card>
      <section aria-labelledby="activity">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <Heading as="h2" id="activity" variant="small" tone="brand" weight="bold">
            {t("activity")}
          </Heading>
          <TabNavigation
            label={t("period")}
            variant="segmented"
            current={String(days)}
            items={[7, 30, 90].map((n) => ({
              value: String(n),
              href: "?dias=" + n,
              label: t("days", { days: n }),
            }))}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {stats.map(({ label, value, Icon }) => (
            <Card variant="panel" as="div" key={label}>
              <div className="flex items-start justify-between gap-2 text-sm font-semibold text-navy">
                {label}
                <Icon
                  aria-hidden
                  size={18}
                  className="shrink-0 text-slate-500"
                />
              </div>
              <strong className="mt-3 block text-4xl tabular-nums text-navy">
                {value.current}
              </strong>
              <Paragraph variant="caption" tone="muted" className="mt-1">
                {t("previous", { count: value.previous, days })}
              </Paragraph>
            </Card>
          ))}
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card variant="panel">
          <Heading as="h2" variant="small" tone="brand" weight="bold">
            {t("daily")}
          </Heading>
          <Paragraph variant="small" tone="muted" className="mt-1">
            {formatShortDay(data.daily[0].date)} –{" "}
            {formatShortDay(data.daily[days - 1].date)}
          </Paragraph>
          {data.applications.current ? (
            <>
              <div
                aria-hidden="true"
                className="mt-5 flex h-32 items-end gap-px border-b border-line"
              >
                {data.daily.map((d) => (
                  <div
                    key={d.date}
                    title={formatShortDay(d.date) + ": " + d.count}
                    className="min-w-0 flex-1 rounded-t-sm bg-blue"
                    style={{ height: (d.count / peak) * 100 + "%" }}
                  />
                ))}
              </div>
              <Paragraph variant="caption" tone="muted" className="mt-2">
                {t("peak", { peak })}
              </Paragraph>
              <Disclosure variant="text" className="mt-4 text-sm" summary={t("breakdown")}>
                <dl className="mt-2 grid max-h-48 grid-cols-[1fr_auto] gap-x-3 overflow-auto">
                  {data.daily.map((d) => (
                    <div key={d.date} className="contents">
                      <dt>{formatShortDay(d.date)}</dt>
                      <dd>{d.count}</dd>
                    </div>
                  ))}
                </dl>
              </Disclosure>
            </>
          ) : (
            <Paragraph variant="small" tone="muted" className="my-8">
              {t("emptyApplications")}
            </Paragraph>
          )}
        </Card>
        <Card variant="panel">
          <Heading as="h2" variant="small" tone="brand" weight="bold">
            {t("top")}
          </Heading>
          {data.top.length ? (
            <ol className="mt-3 divide-y divide-line">
              {data.top.map((row) => (
                <li key={row.id}>
                  <Link
                    href={
                      viewer ? "/admin/ofertas/" + encodeURIComponent(row.id) :
                        "/admin/postulaciones?oferta=" + encodeURIComponent(row.id)
                    }
                    className="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy hover:underline"
                  >
                    {row.title}
                    <strong className="tabular-nums">{row.count}</strong>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <Paragraph variant="small" tone="muted" className="my-8">
              {t("emptyOffers")}
            </Paragraph>
          )}
        </Card>
      </div>
    </div>
  );
}
