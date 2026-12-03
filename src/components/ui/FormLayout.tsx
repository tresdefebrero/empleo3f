import type { ComponentProps } from "react";
import {
  choiceLabelClass,
  formGridClass,
  toolbarClass,
} from "@/constants/ui/forms";

export function FormGrid({ className = "", ...props }: ComponentProps<"form">) {
  return <form {...props} className={formGridClass + " " + className} />;
}

export function ChoiceLabel({
  className = "",
  ...props
}: ComponentProps<"label">) {
  return <label {...props} className={choiceLabelClass + " " + className} />;
}

export function Toolbar({ className = "", ...props }: ComponentProps<"div">) {
  return <div {...props} className={toolbarClass + " " + className} />;
}
