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
