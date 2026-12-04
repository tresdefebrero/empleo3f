import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Typography";

export function PanelSummary({ title, entries }: {
  title: string;
  entries: readonly { label: string; value: string | number }[];
}) {
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">{title}</Heading>
      <Card as="div" variant="panel">
        <dl className="grid gap-5 sm:grid-cols-2">
          {entries.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="mt-1 break-words font-semibold text-navy">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
