import type { adminBatchEntry } from "@/schemas/admin/batch-entry";
import type { z } from "zod";

export type BatchEntry = z.input<typeof adminBatchEntry>;
