import type { connectDatabase } from "@/services/database/connection";

export type Database = ReturnType<typeof connectDatabase>;
