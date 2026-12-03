import { z } from "zod";
import { roleSchema } from "./role";

export const setRoleSchema = z
  .object({ userId: z.string().min(1).max(200), role: roleSchema })
  .strict();
