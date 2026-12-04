import { StatusLabel } from "@/components/ui/Label";
import { DateTime } from "@/components/ui/DateTime";

import { Heading, Paragraph } from "@/components/ui/Typography";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { getTranslations } from "next-intl/server";
import { browserSessions } from "@/services/auth/sessions";
import { requireAdminIdentity } from "@/lib/auth/admin-session";

function Moment({ value }: { value: number }) {
  return <DateTime className="whitespace-nowrap" value={value} />;
}

export default async function SessionsTable() {
  const { lastLogin, sessions } = browserSessions(await requireAdminIdentity());
  const t = await getTranslations("adminSessions");
  return (
    <section aria-labelledby="perfil-sesiones" className="min-w-0">
      <Heading as="h2" id="perfil-sesiones" variant="card" tone="brand">
        {t("title")}
      </Heading>
      <Paragraph variant="small" tone="secondary" className="my-3">
        {lastLogin !== null && (
          <>
            {t.rich("lastSignIn", {
              date: () => <Moment value={lastLogin} />,
            })}{" "}
          </>
        )}
        {t("timeZone")}
      </Paragraph>
      <DataTable label={t("active")}>
        <TableCaption hiddenLabel>{t("active")}</TableCaption>
        <TableHead>
          <TableRow>
            {(["device", "signIn", "activity", "expiry", "ip", "location"] as const).map((key) => (
              <TableHeader key={key} scope="col">
                {t(`columns.${key}`)}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {sessions.map((s, i) => (
            <TableRow key={i}>
              <TableHeader scope="row">
                <span className="block">{s.device}</span>
                {s.current && (
                  <StatusLabel variant="highlight">{t("current")}</StatusLabel>
                )}
              </TableHeader>
              <TableCell>
                <Moment value={s.loginAt} />
              </TableCell>
              <TableCell>
                <Moment value={s.lastSeen} />
              </TableCell>
              <TableCell>
                <Moment value={s.expires} />
              </TableCell>
              <TableCell className="break-words">
                {s.ip || t("notReported")}
              </TableCell>
              <TableCell>{s.location || t("notReported")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </DataTable>
    </section>
  );
}
