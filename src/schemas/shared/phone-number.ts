import { z } from "zod";

export const phoneNumber = z.string().trim().refine((value) => {
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 8 && digits.length <= 15;
});
