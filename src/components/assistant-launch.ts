import { assistantOpenEvent } from "@/constants/assistant/events";

export { assistantOpenEvent } from "@/constants/assistant/events";
import type { MouseEvent } from "react";

// Keep the link usable for modified clicks, standalone navigation and before hydration.
export function openAssistantInPlace(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const request = new CustomEvent(assistantOpenEvent, {
    cancelable: true,
    detail: event.currentTarget,
  });
  if (!window.dispatchEvent(request)) event.preventDefault();
}
