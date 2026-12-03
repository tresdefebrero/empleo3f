"use client";

import { useEffect } from "react";

export function useHomeSectionScroll(section: string) {
  useEffect(() => {
    const hash = "#" + section;
    if (window.location.hash !== hash || window.scrollY !== 0) return;

    // A streamed section may arrive after the browser attempts fragment navigation.
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash === hash && window.scrollY === 0) {
        document.getElementById(section)?.scrollIntoView({ behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [section]);
}
