"use client";
import { Form } from "@/components/ui/FormLayout";
import { sections } from "@/constants/admin/navigation";

import { Link } from "@/components/ui/Link";
import { Button } from "@/components/ui/Controls";

import Image from "next/image";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { LogOut, Menu, UserRound, X } from "@/assets/icons";
import { signOut } from "../actions";

export function AdminSidebar({ username }: { username: string }) {
  const t = useTranslations("adminNavigation");
  const knowledge = useTranslations("adminKnowledge");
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
        <Link
          navigation="next"
          href="/"
          aria-label={t("home")}
          className="inline-flex min-h-11 min-w-0 items-center rounded"
        >
          <Image
            src="/marca-municipal.png"
            alt={t("municipalLogo")}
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
          {t("menu")}
        </Button>
      </div>
      <div
        id="admin-menu"
        className={
          (open ? "flex" : "hidden") +
          " min-h-0 flex-col lg:flex lg:flex-1 lg:overflow-y-auto"
        }
      >
        <nav aria-label={t("title")} className="px-3 py-3 lg:px-4 lg:py-6">
          <ul className="grid gap-1">
            {sections.map(({ href, key, icon: Icon }) => {
              const current =
                pathname === href
                  ? "page"
                  : href !== "/admin" && pathname.startsWith(href + "/")
                    ? "location"
                    : undefined;
              return (
                <li key={href}>
                  <Link
                    navigation="next"
                    href={href}
                    aria-current={current}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-paper aria-[current]:bg-mint aria-[current]:font-bold aria-[current]:text-navy"
                  >
                    <Icon size={19} aria-hidden />
                    {key === "knowledge"
                      ? knowledge("title")
                      : t(`sections.${key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line p-4 sm:px-6 lg:grid lg:gap-3">
          <Link
            navigation="next"
            href="/admin/perfil"
            aria-current={pathname === "/admin/perfil" ? "page" : undefined}
            onClick={() => setOpen(false)}
            className="flex min-w-0 items-center gap-2.5 rounded-md p-2 hover:bg-paper aria-[current]:bg-mint"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-navy">
              <UserRound size={18} aria-hidden />
            </span>
            <span className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">
              <span className="sr-only">{t("signedIn")} </span>
              {username}
              <span className="block text-xs font-medium text-blue">
                {t("profile")}
              </span>
            </span>
          </Link>
          <Form action={signOut}>
            <Button
              variant="custom"
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-navy hover:bg-paper"
            >
              <LogOut size={17} aria-hidden />
              {t("signOut")}
            </Button>
          </Form>
        </div>
      </div>
    </aside>
  );
}
