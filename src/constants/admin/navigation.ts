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
  { href: "/admin", key: "overview", icon: LayoutDashboard },
  { href: "/admin/ofertas", key: "offers", icon: BriefcaseBusiness },
  { href: "/admin/postulaciones", key: "applications", icon: ClipboardList },
  { href: "/admin/propuestas", key: "proposals", icon: FileText },
  { href: "/admin/suscripciones", key: "subscriptions", icon: Mail },
  {
    href: "/admin/conocimiento",
    key: "knowledge",
    icon: BookOpen,
  },
  { href: "/admin/historial", key: "history", icon: History },
];
