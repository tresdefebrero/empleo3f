export type FieldInputProps = {
  id: string;
  name?: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  "aria-describedby"?: string;
};
