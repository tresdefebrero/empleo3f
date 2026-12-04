export type Message = {
  to: string;
  subject: string;
  text: string;
  html: string;
  report?: Uint8Array;
};

export type Delivery = (message: Message, id: string) => Promise<void>;

export type BrandedMessage = Pick<Message, "to" | "subject" | "text" | "report"> & {
  base?: string;
  heading?: string;
  bodyHtml: string;
};
