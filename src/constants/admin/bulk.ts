import { type JobStateChange } from "@/lib/data/db";

export const changes = {
  publish: { publication: "published", from: "draft" },
  unpublish: { publication: "draft", from: "published" },
  archive: { publication: "archived" },
  restore: { publication: "draft", from: "archived" },
  open: { status: "open" },
  close: { status: "closed" },
  unverified: { status: "unverified" },
} as const satisfies Record<string, JobStateChange>;
