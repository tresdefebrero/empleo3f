import type { Database } from "@/types/database/connection";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/node-sqlite";

export function databasePath() {
  return resolve(process.env.EMPLEO_DATA_DIR || ".data", "empleo.sqlite");
}

export function openDatabase(): Database {
  const path = databasePath();
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const client = new DatabaseSync(path);

  try {
    chmodSync(path, 0o600);
    client.exec(`
      PRAGMA busy_timeout=5000;
      PRAGMA foreign_keys=ON;
      PRAGMA journal_mode=WAL;
    `);
    return connectDatabase(client);
  } catch (error) {
    client.close();
    throw error;
  }
}

let connection: Database | undefined;

export function db(): Database {
  return (connection ??= openDatabase());
}

export function connectDatabase(client: DatabaseSync) {
  return drizzle({ client });
}
