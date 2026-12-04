import { getTranslations } from "next-intl/server";
import { DataTable, TableCaption, TableHead, TableBody, TableHeader, TableRow, TableCell } from "@/components/ui/DataTable";
import { Heading } from "@/components/ui/Typography";
import { proposalCountsByKindAndStatus } from "@/services/proposals/review";

const statuses = ["pending", "approved", "rejected"] as const;
const kinds = ["empleo", "habilidad", "primer-empleo"] as const;

export async function ViewerProposals() {
  const t = await getTranslations("viewerTables");
  const p = await getTranslations("adminProposalDetail");
  const nav = await getTranslations("adminNavigation.sections");
  const counts = proposalCountsByKindAndStatus();
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">{nav("proposals")}</Heading>
      <DataTable label={t("proposalTotals")}>
        <TableCaption>{t("proposalTotals")}</TableCaption>
        <TableHead><TableRow>
          <TableHeader scope="col">{p("fields.type")}</TableHeader>
          {statuses.map(status => <TableHeader key={status} scope="col">{p(`statuses.${status}`)}</TableHeader>)}
        </TableRow></TableHead>
        <TableBody>
          {kinds.map(kind => (
            <TableRow key={kind}><TableHeader scope="row">{p(`kinds.${kind}`)}</TableHeader>
              {statuses.map(status => <TableCell key={status}>{counts.find(row => row.kind === kind && row.status === status)?.total ?? 0}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </DataTable>
    </>
  );
}
