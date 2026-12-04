function fold(value: string, marks: RegExp, locale?: string) {
  const base = value.normalize("NFD").replace(marks, "");
  return locale ? base.toLocaleLowerCase(locale) : base.toLowerCase();
}

export function foldText(value: string, locale?: string) {
  return fold(value, /\p{M}/gu, locale);
}

export function foldBasicText(value: string, locale?: string) {
  return fold(value, /[\u0300-\u036f]/g, locale);
}

export function foldWords(value: string, locale?: string) {
  return foldText(value, locale).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
