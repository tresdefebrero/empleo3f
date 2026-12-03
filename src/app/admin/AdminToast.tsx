"use client";
import { Card } from "@/components/ui/Card";
import { eventName, actionNotices } from "@/constants/admin/notices";

import { Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useSearchParams } from "next/navigation";
import { CircleCheck, CircleAlert, Info, X } from "@/assets/icons";
import { type AdminNotice } from "@/lib/admin-notices";

export function notifyAdmin(notice: AdminNotice) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: notice }));
}

export function withErrorNotice(
  action: (previous: string, form: FormData) => Promise<string>,
) {
  return async (previous: string, form: FormData) => {
    const error = await action(previous, form);
    if (error) notifyAdmin({ tone: "error", message: error });
    return error;
  };
}

export function AdminToast() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [notices, setNotices] = useState<(AdminNotice & { id: string })[]>([]);
  const [target, setTarget] = useState<Element | null>(null);
  const dismiss = useCallback(
    (id: string) =>
      setNotices((items) => items.filter((item) => item.id !== id)),
    [],
  );
  const enqueue = useCallback((notice: AdminNotice) => {
    setTarget(
      Array.from(document.querySelectorAll("dialog:modal")).at(-1) ??
        document.body,
    );
    setNotices((items) => [...items, { ...notice, id: crypto.randomUUID() }]);
  }, []);
  useEffect(() => {
    const listener = (event: Event) =>
      enqueue((event as CustomEvent<AdminNotice>).detail);
    const move = () =>
      setTarget(
        Array.from(document.querySelectorAll("dialog:modal")).at(-1) ??
          document.body,
      );
    window.addEventListener(eventName, listener);
    document.addEventListener("close", move, true);
    document.addEventListener("toggle", move, true);
    return () => {
      window.removeEventListener(eventName, listener);
      document.removeEventListener("close", move, true);
      document.removeEventListener("toggle", move, true);
    };
  }, [enqueue]);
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
    const [tone, message] = actionNotices[code as keyof typeof actionNotices];
    enqueue({ tone, message });
  }, [pathname, search, enqueue]);
  if (!notices.length || !target) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-3 bottom-4 z-[100] mx-auto grid max-w-md gap-2 sm:inset-x-auto sm:right-5 sm:mx-0">
      {notices.map((notice) => (
        <ToastItem key={notice.id} notice={notice} dismiss={dismiss} />
      ))}
    </div>,
    target,
  );
}

function ToastItem({
  notice,
  dismiss,
}: {
  notice: AdminNotice & { id: string };
  dismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || notice.tone === "error") return;
    const timer = window.setTimeout(() => dismiss(notice.id), 7500);
    return () => window.clearTimeout(timer);
  }, [notice.id, notice.tone, dismiss, paused]);
  const Icon =
    notice.tone === "success"
      ? CircleCheck
      : notice.tone === "error"
        ? CircleAlert
        : Info;
  return (
    <Card
      as="div"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto flex items-start gap-3 px-4 py-3 text-left text-sm font-semibold text-navy shadow-lg"
    >
      <Icon
        aria-hidden
        size={21}
        className={
          notice.tone === "error"
            ? "shrink-0 text-red-700"
            : notice.tone === "success"
              ? "shrink-0 text-emerald-700"
              : "shrink-0 text-blue"
        }
      />
      <Paragraph
        role={notice.tone === "error" ? "alert" : "status"}
        className="grow self-center"
      >
        {notice.message}
      </Paragraph>
      <Button
        variant="custom"
        type="button"
        onClick={() => dismiss(notice.id)}
        aria-label="Cerrar aviso"
        className="inline-grid size-8 shrink-0 place-items-center rounded hover:bg-mint focus-visible:outline-2"
      >
        <X size={17} />
      </Button>
    </Card>
  );
}
