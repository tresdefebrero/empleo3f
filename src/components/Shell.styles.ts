import { BriefcaseBusiness, Bell, MessageCircle } from "@/assets/icons";

export const footerLinks = [
  {
    key: "jobs",
    href: "/ofertas",
    icon: BriefcaseBusiness,
    stripe: "border-l-[#58b8b3]",
  },
  {
    key: "alerts",
    href: "/alertas",
    icon: Bell,
    stripe: "border-l-[#e9ad45]",
  },
  {
    key: "assistant",
    href: "/asistente",
    icon: MessageCircle,
    stripe: "border-l-[#ae91cb]",
  },
];

export const contactButton =
  "inline-flex size-12 items-center justify-center rounded-full border border-white/60 text-white transition-colors hover:bg-white hover:text-navy focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4";
