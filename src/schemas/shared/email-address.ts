import { z } from "zod";

const maxEmailLength = 254;

export const emailAddress = z.string().email().max(maxEmailLength);
export const trimmedEmailAddress = z.string().trim().email().max(maxEmailLength);
export const normalizedEmailAddress = trimmedEmailAddress.transform((email) =>
  email.toLowerCase(),
);
