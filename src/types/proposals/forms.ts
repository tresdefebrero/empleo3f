import type { employmentGuideTopics } from "@/constants/proposals/presentation";

export type HelpTopic = (typeof employmentGuideTopics)[number];

export type ProposalRouteParams = Promise<{ locale: string; type: string }>;

export type ProposalType = "empleo" | "habilidad";

export type TextFieldProps = {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  maxLength?: number;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
};

export type ProposalFormReceipt = {
  id: string;
  confirmed: boolean;
  contactEmail: string;
};
