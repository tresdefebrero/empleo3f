"use client";
import { Dialog } from "@/components/ui/Dialog";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import dynamic from "next/dynamic";
import { useAssistantBubble } from "@/hooks/assistant/useAssistantBubble";
import { Maximize2, MessagesSquare, Minimize2, X } from "@/assets/icons";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";

const Assistant = dynamic(() => import("./Assistant"), {
  loading: function AssistantLoading() {
    const t = useTranslations("bubble");
    return <Paragraph variant="small" className="p-4">{t("loading")}</Paragraph>;
  },
});

export function AssistantBubble() {
  const t = useTranslations("bubble");
  const pathname = usePathname();
  const {
    activated,
    open,
    expanded,
    hint,
    focusRequest,
    dialog,
    launcher,
    launch,
    close,
    dismissHint,
    restoreFocus,
    toggleSize,
  } = useAssistantBubble();
  if (pathname === "/asistente") return null;
  return (
    <>
      <aside
        aria-label={t("title")}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-7 sm:bottom-6 print:hidden"
      >
        {hint && (
          <div className="hidden items-center rounded-full border border-aqua bg-white pl-4 text-sm font-semibold text-navy shadow-md motion-safe:animate-portal-enter sm:flex">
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
        onClose={restoreFocus}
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
            variant="label"
            id="asistente-titulo"
            className="flex items-center gap-2"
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
              onClick={toggleSize}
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
