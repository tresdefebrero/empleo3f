// SQLite CURRENT_TIMESTAMP and the audited timestamp default store UTC without a suffix.
const sqliteTimestamp = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/;

export function formatSqliteTimestamp(value: Date | number) {
  const date = typeof value === "number" ? new Date(value) : value;
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export function parseStoredTimestamp(value: string | number) {
  const timestamp =
    typeof value === "string" && sqliteTimestamp.test(value)
      ? value.replace(" ", "T") + "Z"
      : value;
  const date = new Date(timestamp);
  return Number.isNaN(date.valueOf()) ? undefined : date;
}
