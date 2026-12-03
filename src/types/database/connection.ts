import type { connectDatabase } from "@/database/connection";

export type Database = ReturnType<typeof connectDatabase>;
