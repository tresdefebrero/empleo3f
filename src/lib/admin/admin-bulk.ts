import { changes } from "@/constants/admin/bulk";

import type { Database } from "@/services/database/connection";
import { adminBatchRequest } from "@/schemas/admin/batch-request";
import { applyJobStateChange, type JobStateChange } from "@/services/offers/writes";
import { transaction } from "@/services/database/transaction";
import { reviewProposal } from "@/services/proposals/proposals";

type BatchCounts = { changed: number; skipped: number };
export type BatchResult = BatchCounts & { error?: "invalidSelection" };

export function applyAdminBatch(
  database: Database,
  input: unknown,
): BatchResult {
  const parsed = adminBatchRequest.safeParse(input);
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
