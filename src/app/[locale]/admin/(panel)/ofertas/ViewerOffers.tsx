import { getTranslations } from "next-intl/server";
import { DataTable, TableHead, TableBody, TableHeader, TableRow, TableCell, TableEmptyRow } from "@/components/ui/DataTable";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import { SelectInput } from "@/components/ui/SelectInput";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { publishedOfferSummaries } from "@/services/offers/queries";
import type { JobsQuery } from "@/types/offers/admin";
import { foldBasicText } from "@/utils/text/fold";

export async function ViewerOffers({ query }: { query: JobsQuery }) {
  const t = await getTranslations("viewerTables");
  const status = await getTranslations("adminOfferEditor.details.statuses");
  const q = typeof query.q === "string" ? query.q : "";
  const state = typeof query.estado === "string" ? query.estado : "";
  const term = foldBasicText(q.trim(), "es");
  const rows = publishedOfferSummaries().filter((job) =>
    (!state || job.status === state) && foldBasicText([job.title, job.location, job.id].join(" "), "es").includes(term)
  );
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">{t("published")}</Heading>
      <FilterSearchForm action="/admin/ofertas" initialQuery={q} label={t("search")} placeholder={t("placeholder")}>
        <SelectInput variant="filter" name="estado" label={t("status")} defaultValue={state}
          options={[{ value: "", label: t("all") }, ...(["open", "unverified", "closed"] as const).map(value => ({ value, label: status(value) }))]} />
      </FilterSearchForm>
      <DataTable label={t("published")}>
        <TableHead><TableRow>
          <TableHeader scope="col">{t("role")}</TableHeader>
          <TableHeader scope="col">{t("location")}</TableHeader>
          <TableHeader scope="col">{t("status")}</TableHeader>
        </TableRow></TableHead>
        <TableBody>
          {rows.map(job => (
            <TableRow key={job.id}>
              <TableHeader scope="row"><Link variant="inline" href={"/admin/ofertas/" + encodeURIComponent(job.id)}>{job.title}</Link></TableHeader>
              <TableCell>{job.location}</TableCell><TableCell>{status(job.status)}</TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableEmptyRow columns={3}>{t("empty")}</TableEmptyRow>}
        </TableBody>
      </DataTable>
    </>
  );
}
