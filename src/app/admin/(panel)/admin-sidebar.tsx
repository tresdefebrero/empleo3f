"use client";
import { Link } from "@/components/ui/Link";
import { Button } from "@/components/ui/Controls";

import Image from "next/image";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  LayoutDashboard,
  History,
  LogOut,
  Mail,
  Menu,
  UserRound,
  X,
} from "@/assets/icons";
import { signOut } from "../actions";

const sections = [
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

export function AdminSidebar({ username }: { username: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <aside
      className="border-b border-line bg-white text-navy print:hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:min-h-24 lg:border-b lg:border-line">
        <Link navigation="next"
          href="/"
          aria-label="Ir al portal público de empleo de Tres de Febrero"
          className="inline-flex min-h-11 min-w-0 items-center rounded"
        >
          <Image
            src="/marca-municipal.png"
            alt="Municipalidad de Tres de Febrero"
            width={900}
            height={191}
            priority
            className="h-auto w-[min(49vw,13rem)] lg:w-full"
          />
        </Link>
        <Button
          variant="custom"
          ref={toggle}
          type="button"
          aria-controls="admin-menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-3 text-sm font-semibold hover:bg-mint lg:hidden"
        >
          {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}{" "}
          Menú
        </Button>
      </div>
      <div
        id="admin-menu"
        className={
          (open ? "flex" : "hidden") +
          " min-h-0 flex-col lg:flex lg:flex-1 lg:overflow-y-auto"
        }
      >
        <nav aria-label="Administración" className="px-3 py-3 lg:px-4 lg:py-6">
          <ul className="grid gap-1">
            {sections.map(({ href, label, icon: Icon }) => {
              const current =
                pathname === href
                  ? "page"
                  : href !== "/admin" && pathname.startsWith(href + "/")
                    ? "location"
                    : undefined;
              return (
                <li key={href}>
                  <Link navigation="next"
                    href={href}
                    aria-current={current}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-paper aria-[current]:bg-mint aria-[current]:font-bold aria-[current]:text-navy"
                  >
                    <Icon size={19} aria-hidden />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line p-4 sm:px-6 lg:grid lg:gap-3">
          <Link navigation="next"
            href="/admin/perfil"
            aria-current={pathname === "/admin/perfil" ? "page" : undefined}
            onClick={() => setOpen(false)}
            className="flex min-w-0 items-center gap-2.5 rounded-md p-2 hover:bg-paper aria-[current]:bg-mint"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-navy">
              <UserRound size={18} aria-hidden />
            </span>
            <span className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">
              <span className="sr-only">Usuario conectado: </span>
              {username}
              <span className="block text-xs font-medium text-blue">
                Mi perfil
              </span>
            </span>
          </Link>
          <form action={signOut}>
            <Button
              variant="custom"
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-navy hover:bg-paper"
            >
              <LogOut size={17} aria-hidden />
              Cerrar sesión
            </Button>
          </form>
        </div>
      </div>
    </aside>
  );
}
