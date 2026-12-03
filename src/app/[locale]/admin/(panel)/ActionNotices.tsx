"use client";
import { actionNotices } from "@/constants/admin/notices";
import { useToast } from "@/hooks/feedback/useToast";
import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export function ActionNotices() {
  const pathname = usePathname();
  const search = useSearchParams();
  const notify = useToast();
  const t = useTranslations("adminNotices");
  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("aviso"),
      id = url.searchParams.get("operacion");
    if (!id || !code || !Object.hasOwn(actionNotices, code)) return;
    url.searchParams.delete("aviso");
    url.searchParams.delete("operacion");
    window.history.replaceState(window.history.state, "", url);
    // An older router entry may still point to this operation after a back navigation.
    try {
      const key = "admin:avisos";
      const seen: string[] = JSON.parse(sessionStorage.getItem(key) || "[]");
      if (seen.includes(id)) return;
      sessionStorage.setItem(key, JSON.stringify([...seen.slice(-127), id]));
    } catch {
      /* The cleaned history entry also prevents replay without storage. */
    }
    const key = code as keyof typeof actionNotices;
    notify({ tone: actionNotices[key], message: t(key) });
  }, [pathname, search, notify, t]);
  return null;
}
