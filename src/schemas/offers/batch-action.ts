import { z } from "zod";
import { changes } from "@/constants/admin/bulk";

export const offerBatchAction = z.enum(
  Object.keys(changes) as (keyof typeof changes)[],
);
