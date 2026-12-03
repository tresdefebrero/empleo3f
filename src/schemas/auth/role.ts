import { z } from "zod";

export const roleSchema = z.enum(["user", "admin"]);

export type AccountRole = z.infer<typeof roleSchema>;
