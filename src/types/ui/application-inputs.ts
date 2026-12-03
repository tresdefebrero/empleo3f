export type InputProps = {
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

export type SelectOption = { value: string; label: string };

export type SelectInputProps = Omit<InputProps, "id"> & {
    id?: string;
    className?: string;
    options: readonly (string | SelectOption)[];
    autocomplete?: boolean;
    variant?: "field" | "filter" | "search" | "toolbar";
    placeholder?: string;
  };

export type CalendarInputProps = InputProps & { min?: string; max?: string };
