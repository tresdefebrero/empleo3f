import type { publicRateLimits } from "@/constants/api/rate-limits";

export type Bucket = { limit: number; seconds: number };

export type RateLimitScope = keyof typeof publicRateLimits;
