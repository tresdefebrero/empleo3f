"use client";

import { useRef, useState } from "react";

export function usePendingTask() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);

  function isPending() {
    return running.current;
  }

  async function run<T>(task: () => Promise<T>) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    try {
      return await task();
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return { pending, isPending, run };
}
