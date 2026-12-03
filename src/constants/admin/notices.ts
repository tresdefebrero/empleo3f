import type { ToastTone } from "@/hooks/feedback/useToast";

export const actionNotices = {
  createdDraft: "success",
  createdPublished: "success",
  updated: "success",
  published: "success",
  unpublished: "success",
  archived: "success",
  restored: "success",
  deleted: "success",
  unchangedOffer: "info",
  approved: "success",
  rejected: "success",
  unchangedProposal: "info",
  conflictProposal: "error",
  failedProposal: "error",
  failedReview: "error",
  invalidProposal: "error",
  reviewed: "success",
  unchangedReview: "info",
} as const satisfies Record<string, ToastTone>;
