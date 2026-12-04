import { ChoiceInput } from "@/components/ui/Controls";
import { Fieldset } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";

export function ProposalChoiceGroup({
  name, legend, options, type = "checkbox", optionalLabel, dataHelp,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  type?: "radio" | "checkbox";
  optionalLabel?: string;
  dataHelp?: string;
}) {
  return (
    <Fieldset data-help={dataHelp}>
      <Legend variant="field" className="mb-2">
        {legend}{optionalLabel && <span className="font-normal"> {optionalLabel}</span>}
      </Legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label }) => (
          <Label variant="option" key={value}>
            <ChoiceInput type={type} name={name} value={value} />
            {label}
          </Label>
        ))}
      </div>
    </Fieldset>
  );
}
