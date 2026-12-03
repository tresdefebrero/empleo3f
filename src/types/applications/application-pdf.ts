import type { applications } from "@/database/schema/applications/application";

export type ApplicationReportEntry = Pick<
  typeof applications.$inferSelect,
  | "id"
  | "job_key"
  | "job_title"
  | "name"
  | "email"
  | "phone"
  | "created_at"
  | "reviewed_at"
  | "dismissed_at"
  | "answers"
  | "cv"
>;
