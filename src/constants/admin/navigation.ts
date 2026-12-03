import {
  BookOpen,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  LayoutDashboard,
  History,
  Mail,
} from "@/assets/icons";

export const sections = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/ofertas", label: "Ofertas", icon: BriefcaseBusiness },
  { href: "/admin/postulaciones", label: "Postulaciones", icon: ClipboardList },
  { href: "/admin/propuestas", label: "Propuestas", icon: FileText },
  { href: "/admin/suscripciones", label: "Suscripciones", icon: Mail },
  {
    href: "/admin/conocimiento",
    label: "Base de conocimiento",
    icon: BookOpen,
  },
  { href: "/admin/historial", label: "Historial", icon: History },
];

export const tabs = [
  ["guias", "Guías"],
  ["preguntas", "Preguntas frecuentes"],
  ["glosario", "Glosario"],
] as const;
