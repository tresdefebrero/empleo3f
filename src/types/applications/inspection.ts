import type { AdminIdentity } from "@/types/auth/session";

export type InspectionAnswer = { label: string; answer: string | string[] };

export type ReviewAccess =
  | AdminIdentity
  | { channel: "mcp"; username: string; tokenId: string };
