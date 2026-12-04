import type { Bucket } from "@/types/api/rate-limit";

export const publicRateLimits = {
  assistantSession: {
    global: { limit: 180, seconds: 60 },
    client: { limit: 30, seconds: 60 },
  },
  assistant: {
    global: { limit: 120, seconds: 60 },
    client: { limit: 20, seconds: 60 },
  },
  municipalCodeSend: {
    global: { limit: 120, seconds: 600 },
    client: { limit: 20, seconds: 600 },
  },
  municipalCodeVerify: {
    global: { limit: 300, seconds: 600 },
    client: { limit: 40, seconds: 600 },
  },
  subscription: {
    global: { limit: 150, seconds: 1800 },
    client: { limit: 12, seconds: 1800 },
  },
  proposal: {
    global: { limit: 120, seconds: 1800 },
    client: { limit: 10, seconds: 1800 },
  },
  application: {
    global: { limit: 120, seconds: 60 },
    client: { limit: 20, seconds: 60 },
  },
} satisfies Record<string, { global: Bucket; client: Bucket }>;
