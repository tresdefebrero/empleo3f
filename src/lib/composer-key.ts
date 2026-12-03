type ComposerKey = Pick<
  KeyboardEvent,
  "key" | "shiftKey" | "repeat" | "isComposing" | "keyCode"
>;

export function composerKeyAction(
  event: ComposerKey,
  question: string,
  sending: boolean,
) {
  if (
    event.key !== "Enter" ||
    event.shiftKey ||
    event.isComposing ||
    event.keyCode === 229
  )
    return "native";
  return event.repeat || sending || !question.trim() ? "ignore" : "submit";
}
