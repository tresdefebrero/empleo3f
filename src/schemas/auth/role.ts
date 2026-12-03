import { z } from "zod";

export const roleSchema = z.enum(["user", "admin"]);
