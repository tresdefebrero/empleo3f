import type { Review } from "./contracts";

export type ApplicationReviewProps = {
  id: string;
  name: string;
  reviewedAt: string | null;
  dismissed: boolean;
  compact?: boolean;
  onReviewed?: (date: string | null) => void;
};

export type ReviewDialogProps = {
  id: string;
  name: string;
  onClose: () => void;
  change: (reviewed: boolean) => Promise<Review | undefined>;
  updating: boolean;
};

export type ReviewMessages = {
  expired: string;
  failed: string;
};
