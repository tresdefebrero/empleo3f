import type { DatabaseSync } from "node:sqlite";

export function transaction<T>(
  database: DatabaseSync,
  work: () => T,
  mode: "read" | "write" = "write",
): T {
  const nested = database.isTransaction;
  database.exec(
    nested
      ? "SAVEPOINT empleo_nested"
      : mode === "read"
        ? "BEGIN"
        : "BEGIN IMMEDIATE",
  );
  try {
    const result = work();
    database.exec(nested ? "RELEASE empleo_nested" : "COMMIT");
    return result;
  } catch (error) {
    database.exec(
      nested ? "ROLLBACK TO empleo_nested; RELEASE empleo_nested" : "ROLLBACK",
    );
    throw error;
  }
}
