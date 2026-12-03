export type BatchCounts = { changed: number; skipped: number };

export type BatchResult = BatchCounts & { error?: "invalidSelection" };
