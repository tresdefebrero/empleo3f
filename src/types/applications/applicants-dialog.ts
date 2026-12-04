import type { WithChildren } from "@/types/ui/layout";

export type DialogOffer = { id: string; title: string; archived: boolean };

export type ApplicantsDialogTarget = {
  job: DialogOffer;
  applicationId?: string;
};

export type ApplicantsDialogState = {
  target: ApplicantsDialogTarget | null;
  open: (job: DialogOffer) => void;
  close: () => void;
};

export type ApplicantsProviderProps = WithChildren & {
  initial: ApplicantsDialogTarget | null;
};

export type OpenApplicantsButtonProps = { job: DialogOffer; count: number };

export type ApplicantsDialogProps = {
  target: ApplicantsDialogTarget;
  onClose: () => void;
};

export type ApplicantsRequest = {
  page: number;
  app?: string;
  attempt: number;
};

export type ApplicantPageMessages = {
  missing: string;
  expired: string;
  failed: string;
};
