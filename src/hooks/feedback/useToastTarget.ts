"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  document.addEventListener("close", onChange, true);
  document.addEventListener("toggle", onChange, true);
  return () => {
    document.removeEventListener("close", onChange, true);
    document.removeEventListener("toggle", onChange, true);
  };
}

function portalTarget() {
  return Array.from(document.querySelectorAll("dialog:modal")).at(-1) ?? document.body;
}

export function useToastTarget() {
  return useSyncExternalStore(subscribe, portalTarget, () => null);
}
