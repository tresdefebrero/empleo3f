export function formatIsoUtcDate(value: Date | number) {
  const date = typeof value === "number" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

export function parseIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return;

  const date = new Date(value + "T00:00:00Z");
  if (!Number.isNaN(date.valueOf()) && formatIsoUtcDate(date) === value) return date;
}

export function formatCalendarDate(date: Date) {
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function mondayFirstIndex(sundayBasedDay: number) {
  return (sundayBasedDay + 6) % 7;
}
