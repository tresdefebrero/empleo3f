export function foldText(value: string, locale?: string) {
  const base = value.normalize("NFD").replace(/\p{M}/gu, "");
  return locale ? base.toLocaleLowerCase(locale) : base.toLowerCase();
}
