import { BriefcaseBusiness, HandHelping } from "@/assets/icons";

export const opportunities = [
  {
    type: "empleo",
    icon: BriefcaseBusiness,
    stripe: "border-t-aqua",
    background: "bg-mint",
  },
  {
    type: "habilidad",
    icon: HandHelping,
    stripe: "border-t-gold",
    background: "bg-amber-50",
  },
] as const;
