"use client";
import { Dialog } from "@/components/ui/Dialog";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import dynamic from "next/dynamic";
import { assistantOpenEvent } from "@/constants/assistant/events";
import { Maximize2, MessagesSquare, Minimize2, X } from "@/assets/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";

const Assistant = dynamic(() => import("./Assistant"), {
  loading: () => (
    <Paragraph className="p-4 text-sm">Cargando asistente…</Paragraph>
  ),
});

export function AssistantBubble() {
  const t = useTranslations("bubble");
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [activated, setActivated] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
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
  const launcher = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const animation = useRef<Animation | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const launch = useCallback((source: HTMLElement) => {
    const el = dialog.current;
    if (!el) return;
    animation.current?.cancel();
    opener.current = source;
    setHint(null);
    setActivated(true);
    if (!el.open) {
      el.showModal();
      if (!reducedMotion())
        animation.current = el.animate(
          [
            { opacity: 0, transform: "translateY(10px) scale(.98)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 180, easing: "ease-out" },
        );
    }
    setOpen(true);
    setFocusRequest((n) => n + 1);
  }, []);
  useEffect(() => {
    function handle(event: Event) {
      if (
        !dialog.current ||
        !(event instanceof CustomEvent) ||
        !(event.detail instanceof HTMLElement)
      )
        return;
      event.preventDefault();
      launch(event.detail);
    }
    window.addEventListener(assistantOpenEvent, handle);
    return () => window.removeEventListener(assistantOpenEvent, handle);
  }, [launch]);
  function close() {
    const el = dialog.current;
    if (!el?.open) return;
    animation.current?.cancel();
    if (reducedMotion()) {
      el.close();
      return;
    }
    const exit = el.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(10px) scale(.98)" },
      ],
      { duration: 140, easing: "ease-in", fill: "forwards" },
    );
    animation.current = exit;
    exit.onfinish = () => {
      el.close();
      exit.cancel();
      animation.current = null;
    };
  }
  if (pathname === "/asistente") return null;
  return (
    <>
      <aside
        aria-label={t("title")}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-7 sm:bottom-6 print:hidden"
      >
        {hint && (
          <div className="flex items-center motion-safe:animate-portal-enter rounded-full border border-aqua bg-white pl-4 text-xs font-semibold text-navy shadow-md sm:text-sm">
            <Button
              variant="custom"
              type="button"
              className="py-2.5"
              onClick={(event) => launch(event.currentTarget)}
            >
              {t(hint)}
            </Button>
            <Button
              variant="custom"
              type="button"
              aria-label={t("hideHint")}
              onClick={dismissHint}
              className="grid size-9 place-items-center rounded-full"
            >
              <X size={13} />
            </Button>
          </div>
        )}
        <Button
          variant="custom"
          type="button"
          onClick={(event) => launch(event.currentTarget)}
          ref={launcher}
          aria-label={t("open")}
          title={t("open")}
          aria-haspopup="dialog"
          aria-controls="asistente-flotante"
          aria-expanded={open}
          className="grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-white bg-navy text-white shadow-xl hover:bg-blue motion-safe:transition-transform motion-safe:hover:scale-105 sm:size-20"
        >
          <MessagesSquare aria-hidden size={34} strokeWidth={1.8} />
        </Button>
      </aside>
      <Dialog
        id="asistente-flotante"
        ref={dialog}
        aria-labelledby="asistente-titulo"
        onClose={() => {
          setOpen(false);
          (opener.current?.isConnected
            ? opener.current
            : launcher.current
          )?.focus({ preventScroll: true });
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }}
        className={
          "fixed inset-auto right-2 bottom-[max(.5rem,env(safe-area-inset-bottom))] m-0 max-h-none max-w-none flex-col overflow-hidden rounded-2xl border border-aqua bg-white text-navy shadow-2xl backdrop:bg-navy/20 open:flex origin-bottom-right motion-safe:transition-[width,height] motion-safe:duration-200 sm:right-7 sm:bottom-6 print:hidden " +
          (expanded
            ? "h-[min(92dvh,54rem)] w-[min(51rem,calc(100vw-1rem))]"
            : "h-[min(76dvh,40rem)] w-[min(31rem,calc(100vw-1rem))]")
        }
      >
        <header className="flex shrink-0 items-center justify-between gap-3 bg-navy px-4 py-3 text-white">
          <Heading
            as="h2"
            id="asistente-titulo"
            className="flex items-center gap-2 font-semibold"
          >
            <MessagesSquare size={22} />
            {t("title")}
          </Heading>
          <div className="flex items-center gap-1">
            <Button
              variant="icon"
              type="button"
              aria-label={expanded ? "Reducir asistente" : "Ampliar asistente"}
              title={expanded ? "Reducir asistente" : "Ampliar asistente"}
              onClick={() => setExpanded((current) => !current)}
              className="hover:bg-white/15"
            >
              {expanded ? (
                <Minimize2 size={19} aria-hidden />
              ) : (
                <Maximize2 size={19} aria-hidden />
              )}
            </Button>
            <Button
              variant="icon"
              type="button"
              onClick={close}
              aria-label={t("close")}
              className="hover:bg-white/15"
            >
              <X />
            </Button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-hidden">
          {activated && <Assistant compact focusRequest={focusRequest} />}
        </div>
      </Dialog>
    </>
  );
}
