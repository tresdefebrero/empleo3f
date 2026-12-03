export type Message = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  report?: Uint8Array;
};

export type Delivery = (message: Message, id: string) => Promise<void>;
