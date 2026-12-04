"use client";

import { useEffect, useMemo, useState } from "react";

export function useProgressiveReply(text: string) {
  const tokens = useMemo(() => text.match(/\S+\s*|\s+/gu) ?? [], [text]);
  const [visible, setVisible] = useState(1);

  useEffect(() => {
    if (tokens.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(tokens.length);
      return;
    }
    const started = performance.now();
    const duration = Math.min(tokens.length * 30, 1800);
    const timer = window.setInterval(() => {
      const fraction = Math.min((performance.now() - started) / duration, 1);
      setVisible(Math.max(1, Math.floor(tokens.length * fraction)));
      if (fraction === 1) window.clearInterval(timer);
    }, 40);
    return () => window.clearInterval(timer);
  }, [tokens]);

  return {
    text: tokens.slice(0, visible).join(""),
    complete: visible >= tokens.length,
  };
}
