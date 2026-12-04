import { hourMs } from "@/constants/time";

const firstRetryMs = 30_000;
const maxRetryExponent = 7;

export function deliveryRetryDelayMs(attempts: number) {
  const exponent = Math.min(attempts - 1, maxRetryExponent);
  return Math.min(hourMs, firstRetryMs * 2 ** exponent);
}
