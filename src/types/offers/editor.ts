import type { JobInput, Publication } from "@/types/offers/contracts";
import type { SelectOption } from "@/types/ui/select-input";
import type { Job } from "@/types/offers/offer";

export type TermProps = {
  name: string;
  title: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
};

export type DraftField = {
  label: string;
  type: string;
  required: boolean;
  choices: string;
};

export type OfferQuestionDraft = DraftField & { id: number };

export type OfferEditorProps = {
  job?: Job;
  revision?: number;
  publication?: Publication;
  proposal?: { id: string; offer: JobInput };
};

export type OfferQuestionsProps = {
  questions: OfferQuestionDraft[];
  add: (preset?: DraftField) => void;
  update: (id: number, patch: Partial<DraftField>) => void;
  remove: (id: number) => void;
};

export type QuestionFieldsProps = {
  question: OfferQuestionDraft;
  index: number;
  options: SelectOption[];
  onChange: (patch: Partial<DraftField>) => void;
  onRemove: () => void;
};
