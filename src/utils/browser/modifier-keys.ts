export function hasModifierKey(
  event: Pick<MouseEvent, "altKey" | "ctrlKey" | "metaKey" | "shiftKey">,
) {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}
