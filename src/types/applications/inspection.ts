import type { ApplicationAnswer } from "@/types/applications/contracts";
import type { AdminIdentity } from "@/types/auth/session";

export type InspectionAnswer = ApplicationAnswer;

export type ReviewAccess =
  | AdminIdentity
  | { channel: "mcp"; username: string; tokenId: string };
