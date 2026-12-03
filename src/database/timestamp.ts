import { integer } from "drizzle-orm/sqlite-core";

export const date = (name: string) => integer(name, { mode: "timestamp_ms" });
