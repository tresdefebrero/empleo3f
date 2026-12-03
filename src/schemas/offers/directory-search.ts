import { z } from "zod";

const filter = z.preprocess(
  (value) => (Array.isArray(value) ? value[0] : value),
  z.string().trim().max(180).default("").catch(""),
);

export const directorySearchSchema = z.object({
  q: filter,
  location: filter,
  sector: filter,
});

export type DirectorySearch = z.infer<typeof directorySearchSchema>;
