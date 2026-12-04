"use server";
import type { BatchResult } from "@/types/admin/admin-bulk";
import type { BatchEntry } from "@/types/admin/contracts";
import { auditMutation } from "@/services/audit/admin-audit";

import { revalidateOfferViews } from "@/lib/offers/revalidate-offers";
import { getTranslations } from "next-intl/server";
import { revalidateProposalViews } from "@/lib/navigation/revalidate-proposals";
import { requireAdmin } from "@/lib/auth/admin-session";
import { applyAdminBatch } from "@/services/admin/bulk";
import { db } from "@/database/connection";

export async function bulkAdminAction(
  kind: "offers" | "proposals",
  action: string,
  entries: BatchEntry[],
): Promise<Omit<BatchResult, "error"> & { error?: string }> {
  const actor = await requireAdmin();
  const result = auditMutation(
    db(),
    actor,
    "batch." + kind + "." + action,
    () => applyAdminBatch(db(), { kind, action, entries }),
  );
  if (result.error) {
    const t = await getTranslations("adminErrors");
    return { ...result, error: t(result.error) };
  }
  if (!result.changed) return result;

  if (kind === "offers") await revalidateOfferViews();
  else await revalidateProposalViews();
  return result;
}
