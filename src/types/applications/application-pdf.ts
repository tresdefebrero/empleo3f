export type ApplicationReportEntry = {
  id: string;
  job_key: string;
  job_title: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  reviewed_at: string | null;
  dismissed_at: string | null;
  answers: string;
  cv: Uint8Array;
};
