export type NewsletterFrequencyFormProps = { current: "daily" | "weekly" };

export type Newsletter = {
  to: string;
  frequency: "daily" | "weekly";
  jobs: { id: string; title: string; location?: string }[];
  base: string;
  unsubscribeToken?: string;
  example?: boolean;
};

export type NewsletterFrequency = "daily" | "weekly";
