import { aliases } from "@/constants/assistant/questions";

// Keys in this table describe a complete, context-independent request. Keep translations separate:
// callers may reuse the answer verbatim. Alias matching never operates on substrings.

function aliasText(value: string) {
  // Accept omitted accent marks in the listed phrases. Preserve ñ and punctuation inside a question.
  return value
    .normalize("NFD")
    .replace(/\u0301/g, "")
    .normalize("NFC");
}

const known = new Map(
  Object.entries(aliases).flatMap(([key, phrases]) =>
    phrases.map((phrase) => [aliasText(phrase), key] as const),
  ),
);

export function cacheQuestion(question: string): string {
  const literal = question
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  const phrase = literal
    .replace(/^¿/, "")
    .replace(/[?.!]$/, "")
    .replace(/^(por favor|please),? /, "")
    .replace(/,? (por favor|please)$/, "");
  const key = known.get(aliasText(phrase));
  // Mixed-language requests can convey an answer-language preference.
  const mixedLanguage =
    (key?.startsWith("es:") && /\bplease\b/.test(literal)) ||
    (key?.startsWith("en:") && /\bpor favor\b/.test(literal));
  return key && !mixedLanguage ? key : "literal:" + literal;
}
