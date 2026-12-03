import { changes } from "@/constants/admin/bulk";

import type { Database } from "@/lib/data/database";
import { z } from "zod";
import {
  applyJobStateChange,
  transaction,
  type JobStateChange,
} from "@/lib/data/db";
import { reviewProposal } from "@/services/proposals/proposals";

const entry = z.object({
  id: z.string().min(1),
  revision: z.number().int().positive().optional(),
});
const batch = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("offers"),
    action: z.enum(Object.keys(changes) as (keyof typeof changes)[]),
    entries: z.array(entry.required()).min(1),
  }),
  z.object({
    kind: z.literal("proposals"),
    action: z.enum(["approve", "reject"]),
    entries: z.array(entry).min(1),
  }),
]);

export type BatchEntry = z.input<typeof entry>;
type BatchCounts = { changed: number; skipped: number };
export type BatchResult = BatchCounts & { error?: "invalidSelection" };

export function applyAdminBatch(
  database: Database,
  input: unknown,
): BatchResult {
  const parsed = batch.safeParse(input);
  if (!parsed.success)
    return {
      changed: 0,
      skipped: 0,
      error: "invalidSelection",
    };
  const request = parsed.data;
  return transaction(database, () => {
    const seen = new Set<string>();
    let changed = 0;
    for (const selected of request.entries) {
      if (seen.has(selected.id)) continue;
      seen.add(selected.id);
      const result =
        request.kind === "offers"
          ? applyJobStateChange(
              database,
              selected.id,
              selected.revision!,
              changes[request.action],
            )
          : reviewProposal(
              selected.id,
              request.action === "approve" ? "approved" : "rejected",
              "",
              database,
            );
      if (result === "updated") changed++;
    }
    return { changed, skipped: request.entries.length - changed };
  });
}
