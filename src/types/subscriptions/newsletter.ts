import type { newsletterFrequency } from "@/schemas/subscriptions/frequency";
import type { z } from "zod";

export type NewsletterFrequency = z.output<typeof newsletterFrequency>;

export type NewsletterFrequencyFormProps = { current: NewsletterFrequency };

export type Newsletter = {
  to: string;
  frequency: NewsletterFrequency;
  jobs: { id: string; title: string; location?: string }[];
  base: string;
  unsubscribeToken?: string;
  example?: boolean;
};

export type NewsletterBatch = {
  start: number;
  end: number;
  frequency: NewsletterFrequency;
  carried?: number[];
};
