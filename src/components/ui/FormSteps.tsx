import { Check } from "@/assets/icons";
import type { FormStepsProps } from "@/types/ui/form-steps";

const indicators = {
  numbered: {
    list: "mb-6 gap-2 border-b border-line pb-4",
    step: "flex items-start gap-1.5 text-xs text-slate-600 aria-[current]:font-bold aria-[current]:text-navy sm:items-center sm:gap-2 sm:text-sm",
    number: "grid size-5 shrink-0 place-items-center rounded-full bg-slate-100 group-aria-[current]:bg-navy group-aria-[current]:text-white sm:size-6",
  },
  underlined: {
    list: "gap-2 text-sm",
    step: "border-b-2 border-line py-2 text-slate-600 aria-[current]:border-navy aria-[current]:font-bold aria-[current]:text-navy",
    number: "",
  },
  progress: {
    list: "mb-6 gap-2 sm:gap-4",
    step: "flex items-center gap-1.5 border-b-[3px] border-line pb-2 text-xs text-slate-600 aria-[current]:border-blue aria-[current]:font-bold aria-[current]:text-navy data-[complete]:border-teal-600 data-[complete]:text-navy sm:gap-2 sm:text-sm",
    number: "grid size-6 shrink-0 place-items-center rounded-full bg-paper group-aria-[current]:bg-navy group-aria-[current]:text-white group-data-[complete]:bg-mint group-data-[complete]:text-navy",
  },
};

export function FormSteps({
  label,
  steps,
  current,
  variant = "numbered",
  marker,
}: FormStepsProps) {
  const style = indicators[variant];
  return (
    <ol
      aria-label={label}
      className={"grid " + style.list}
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => {
        const complete = variant === "progress" && index < current;
        return (
          <li
            key={index}
            className={"group " + style.step}
            aria-current={current === index ? "step" : undefined}
            data-complete={complete ? "" : undefined}
          >
            <span aria-hidden="true" className={style.number || undefined}>
              {complete ? <Check size={14} /> : marker?.(index) ?? index + 1}
              {variant === "underlined" ? ". " : ""}
            </span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
