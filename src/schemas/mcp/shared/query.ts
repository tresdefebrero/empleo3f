import { z } from "zod";

export const page = z.number().int().min(1).max(100000).default(1);
export const search = z.string().trim().max(180).default("");
export const sortDirection = z.enum(["asc", "desc"]).optional();
