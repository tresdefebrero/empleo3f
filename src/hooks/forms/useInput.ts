"use client";
import { useState } from "react";

export function useInput(props: {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  const [local, setLocal] = useState(props.defaultValue ?? "");
  return [
    props.value ?? local,
    (next: string) => {
      setLocal(next);
      props.onChange?.(next);
    },
  ] as const;
}
