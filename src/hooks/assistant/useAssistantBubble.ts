"use client";

import { assistantOpenEvent } from "@/constants/assistant/events";
import type { AssistantBubbleHint } from "@/types/assistant/client";
import { useCallback, useEffect, useRef, useState } from "react";

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useAssistantBubble() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [activated, setActivated] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hint, setHint] = useState<AssistantBubbleHint>("greeting");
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
  function restoreFocus() {
    setOpen(false);
    (opener.current?.isConnected ? opener.current : launcher.current)?.focus({
      preventScroll: true,
    });
  }

  return {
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
    toggleSize: () => setExpanded((current) => !current),
  };
}
