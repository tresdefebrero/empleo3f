"use client";

import dynamic from "next/dynamic";
import { MessagesSquare, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";

const Assistant = dynamic(() => import("./Assistant"), {
  loading: () => <p className="p-4 text-sm">Cargando asistente…</p>,
});

export function AssistantBubble() {
  const t = useTranslations("bubble");
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [activated, setActivated] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState<"greeting" | "invitation" | null>(
    "greeting",
  );
  useEffect(() => {
    if (sessionStorage.getItem("empleo3f-dismissed-greeting") === "off") {
      setHint(null);
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () =>
        setHint((current) => (current === "greeting" ? "invitation" : current)),
      6500,
    );
    return () => window.clearTimeout(timer);
  }, []);
  function dismissHint() {
    setHint(null);
    sessionStorage.setItem("empleo3f-dismissed-greeting", "off");
  }
  function launch() {
    setHint(null);
    setActivated(true);
    dialog.current?.showModal();
    setOpen(true);
  }
  if (pathname === "/asistente") return null;
  return (
    <>
      <aside
        aria-label={t("title")}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-7 sm:bottom-6 print:hidden"
      >
        {hint && (
          <div className="flex items-center rounded-full border border-aqua bg-white pl-4 text-xs font-semibold text-navy shadow-md sm:text-sm">
            <button type="button" className="py-2.5" onClick={launch}>
              {t(hint)}
            </button>
            <button
              type="button"
              aria-label={t("hideHint")}
              onClick={dismissHint}
              className="grid size-9 place-items-center rounded-full"
            >
              <X size={13} />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={launch}
          aria-label={t("open")}
          title={t("open")}
          aria-haspopup="dialog"
          aria-controls="asistente-flotante"
          aria-expanded={open}
          className="grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-white bg-navy text-white shadow-xl hover:bg-blue motion-safe:transition-transform motion-safe:hover:scale-105 sm:size-20"
        >
          <MessagesSquare aria-hidden size={34} strokeWidth={1.8} />
        </button>
      </aside>
      <dialog
        id="asistente-flotante"
        ref={dialog}
        aria-labelledby="asistente-titulo"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-auto right-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] m-0 max-h-[min(78dvh,44rem)] w-[min(26rem,calc(100vw-1.5rem))] max-w-none flex-col overflow-hidden rounded-2xl border border-aqua bg-white text-navy shadow-2xl backdrop:bg-navy/15 open:flex sm:right-7 sm:bottom-6 print:hidden"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 bg-navy px-4 py-3 text-white">
          <h2
            id="asistente-titulo"
            className="flex items-center gap-2 font-semibold"
          >
            <MessagesSquare size={22} />
            {t("title")}
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("close")}
            className="grid size-10 place-items-center rounded-full hover:bg-white/15"
          >
            <X />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          {activated && <Assistant compact />}
        </div>
      </dialog>
    </>
  );
}
