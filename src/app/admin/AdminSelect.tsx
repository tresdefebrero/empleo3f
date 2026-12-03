"use client";

import { useId, type ComponentProps } from "react";
import { SelectInput } from "@/components/ui/ApplicationInputs";

type AdminSelectProps = Omit<ComponentProps<typeof SelectInput>, "id"> & {
  id?: string;
  className?: string;
};

export function AdminSelect({ id, className, ...props }: AdminSelectProps) {
  const generated = useId();
  return (
    <div className={className}>
      <SelectInput id={id ?? generated} {...props} />
    </div>
  );
}
