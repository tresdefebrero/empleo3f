import type { FormErrorMessageProps } from "@/types/ui/form-layout";
import { Paragraph } from "./Typography";

export function FormErrorMessage({
  message,
  variant = "small",
  ...props
}: FormErrorMessageProps) {
  if (!message) return null;

  return (
    <Paragraph {...props} role="alert" variant={variant} tone="danger">
      {message}
    </Paragraph>
  );
}
