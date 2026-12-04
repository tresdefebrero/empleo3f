import { assistantOpenEvent } from "@/constants/assistant/events";
import { hasModifierKey } from "@/utils/browser/modifier-keys";
import type { MouseEvent } from "react";

// Keep the link usable for modified clicks, standalone navigation and before hydration.
export function openAssistantInPlace(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button || hasModifierKey(event)) return;
  const request = new CustomEvent(assistantOpenEvent, {
    cancelable: true,
    detail: event.currentTarget,
  });
  if (!window.dispatchEvent(request)) event.preventDefault();
}
