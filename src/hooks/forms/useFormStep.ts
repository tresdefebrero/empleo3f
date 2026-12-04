"use client";

import { useEffect, useRef, useState } from "react";

export function useFormStep() {
  const [step, move] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    heading.current?.focus();
  }, [step]);

  return { step, move, heading };
}
