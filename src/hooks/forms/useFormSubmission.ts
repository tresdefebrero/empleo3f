"use client";

import { useRef, useState } from "react";

export function useFormSubmission() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);

  function isPending() {
    return running.current;
  }

  async function run(submit: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    try {
      await submit();
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return { pending, isPending, run };
}
