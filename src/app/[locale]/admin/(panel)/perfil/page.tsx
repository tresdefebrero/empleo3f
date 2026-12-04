import { PanelSummary } from "../PanelSummary";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { tokenLifetimeDays } from "@/constants/mcp";
import { Cable } from "@/assets/icons";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import { listMcpTokens } from "@/services/mcp/credentials";
import { absolute } from "@/lib/seo/seo";

import { Credentials } from "./Credentials";
import SessionsTable from "./SessionsTable";

export default async function ProfilePage() {
  const access = await requirePanelAccess();
  const t = await getTranslations("adminProfile");
  if (access.mode === "viewer") {
    const viewer = await getTranslations("viewerSections");
    return <PanelSummary title={t("title")} entries={[
      { label: viewer("email"), value: access.email },
      { label: viewer("permission"), value: viewer("readOnly") },
    ]} />;
  }
  const owner = access.admin;
  return (
    <>
      <nav aria-label={t("breadcrumb")} className="pt-3 text-sm">
        <Link variant="inline" href="/admin">
          {t("admin")}
        </Link>{" "}
        / {t("title")}
      </nav>
      <Heading as="h1" variant="page" className="my-6">
        {t("title")}
      </Heading>
      <Paragraph className="mb-7">
        {t.rich("account", {
          username: owner.username,
          strong: (text) => <strong>{text}</strong>,
        })}
      </Paragraph>
      <SessionsTable />
      <Card
        id="integraciones"
        aria-labelledby="mcp-title"
        variant="panel"
        className="my-7 grid gap-5"
      >
        <Heading
          as="h2"
          id="mcp-title"
          variant="card"
          tone="brand"
          className="flex items-center gap-3"
        >
          <Cable aria-hidden />
          {t("integrations")}
        </Heading>
        <Paragraph className="max-w-3xl">
          {t("description", { days: tokenLifetimeDays })}
        </Paragraph>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{t("create")}</li>
          <li>
            {t.rich("connect", {
              url: absolute("/api/mcp"),
              code: (text) => <code className="break-all">{text}</code>,
            })}
          </li>
          <li>
            {t.rich("authenticate", {
              bearer: "Authorization: Bearer <tu token>",
              code: (text) => <code>{text}</code>,
            })}
          </li>
        </ol>
        <div className="flex flex-wrap gap-4">
          <Link variant="inline" href="/admin/conocimiento">
            {t("guides")}
          </Link>
          <Link
            navigation="native"
            variant="inline"
            href="/api/mcp/docs"
            target="_blank"
            rel="noreferrer"
          >
            {t("apiDocs")}
          </Link>
        </div>
        <Credentials items={listMcpTokens(owner)} now={Date.now()} />
      </Card>
    </>
  );
}
