export type ComposerKey = Pick<
  KeyboardEvent,
  "key" | "shiftKey" | "repeat" | "isComposing" | "keyCode"
>;
