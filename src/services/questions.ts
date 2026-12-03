export { suggestions } from "@/constants/assistant/questions";

export { whatsapp } from "@/constants/office";
export type Answer = {
  text: string;
  links: { href: string; label: string; detail?: string }[];
  copies?: { label: string; value: string }[];
};
