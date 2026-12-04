import { getTranslations } from "next-intl/server";
import { DataTable, TableCaption, TableHead, TableBody, TableHeader, TableRow, TableCell } from "@/components/ui/DataTable";
import { Heading } from "@/components/ui/Typography";
import { applicationCountsByReviewStatus, listViewerDemoApplications } from "@/services/applications/queries";

export async function ViewerApplications() {
  const t = await getTranslations("viewerTables");
  const applications = await getTranslations("adminApplications");
  const counts = new Map(applicationCountsByReviewStatus().map(row => [row.status, row.total]));
  const samples = listViewerDemoApplications();
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">{applications("title")}</Heading>
      {samples.length > 0 && (
        <section className="mb-6">
          <DataTable label={t("demoApplications")}>
            <TableCaption>{t("demoApplications")}</TableCaption>
            <TableHead>
              <TableRow>
                <TableHeader scope="col">{applications("columns.applicant")}</TableHeader>
                <TableHeader scope="col">{applications("columns.offer")}</TableHeader>
                <TableHeader scope="col">{t("status")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {samples.map(({ id, name, offer, status }) => (
                <TableRow key={id}>
                  <TableHeader scope="row">{name}</TableHeader>
                  <TableCell>{offer}</TableCell>
                  <TableCell>{applications(`status.${status}`)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        </section>
      )}
      <DataTable label={t("applicationTotals")}>
        <TableCaption>{t("applicationTotals")}</TableCaption>
        <TableHead><TableRow><TableHeader scope="col">{t("status")}</TableHeader><TableHeader scope="col">{t("total")}</TableHeader></TableRow></TableHead>
        <TableBody>
          {(["new", "reviewed", "dismissed"] as const).map(status => (
            <TableRow key={status}><TableHeader scope="row">{applications(`status.${status}`)}</TableHeader><TableCell>{counts.get(status) ?? 0}</TableCell></TableRow>
          ))}
        </TableBody>
      </DataTable>
    </>
  );
}
