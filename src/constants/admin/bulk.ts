import { type JobStateChange } from "@/services/offers/writes";

export const changes = {
  publish: { publication: "published", from: "draft" },
  unpublish: { publication: "draft", from: "published" },
  archive: { publication: "archived" },
  restore: { publication: "draft", from: "archived" },
  open: { status: "open" },
  close: { status: "closed" },
  unverified: { status: "unverified" },
} as const satisfies Record<string, JobStateChange>;
