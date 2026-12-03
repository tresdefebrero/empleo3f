"use client";
import { CircleCheck, CircleAlert, Info, X } from "@/assets/icons";
import { useToastStore } from "@/hooks/feedback/useToast";
import { useToastTarget } from "@/hooks/feedback/useToastTarget";
import type { ToastItem } from "@/types/ui/toast";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Card } from "./Card";
import { Button } from "./Controls";
import { Paragraph } from "./Typography";

const icons = { success: CircleCheck, error: CircleAlert, info: Info };
const colors = {
  success: "text-emerald-700",
  error: "text-red-700",
  info: "text-blue",
};

export function ToastViewport() {
  const notices = useToastStore((state) => state.notices);
  const dismiss = useToastStore((state) => state.dismiss);
  const target = useToastTarget();
  if (!notices.length || !target) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-x-3 bottom-4 z-[100] mx-auto grid max-w-md gap-2 sm:inset-x-auto sm:right-5 sm:mx-0 print:hidden">
      {notices.map((notice) => (
        <Toast key={notice.id} notice={notice} dismiss={dismiss} />
      ))}
    </div>,
    target,
  );
}

function Toast({
  notice,
  dismiss,
}: {
  notice: ToastItem;
  dismiss: (id: number) => void;
}) {
  const t = useTranslations("controls");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (hovered || focused || notice.tone === "error") return;
    const timer = window.setTimeout(() => dismiss(notice.id), 7500);
    return () => window.clearTimeout(timer);
  }, [notice.id, notice.tone, dismiss, hovered, focused]);

  const Icon = icons[notice.tone];
  return (
    <Card
      as="div"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      className="pointer-events-auto flex items-start gap-3 px-4 py-3 text-left text-sm font-semibold text-navy shadow-lg"
    >
      <Icon
        aria-hidden
        size={21}
        className={"shrink-0 " + colors[notice.tone]}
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
        aria-label={t("dismissNotice")}
        className="inline-grid size-8 shrink-0 place-items-center rounded hover:bg-mint focus-visible:outline-2"
      >
        <X size={17} aria-hidden />
      </Button>
    </Card>
  );
}
