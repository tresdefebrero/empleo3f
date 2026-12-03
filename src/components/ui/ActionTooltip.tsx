"use client";

import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";

export function ActionTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement<{ "aria-label"?: string }>;
}) {
  const trigger = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const box = hint.current;
    const anchor = trigger.current;
    if (!open || !box || !anchor) return;
    // The top layer keeps the label visible inside scrollable tables and modal dialogs.
    box.showPopover();
    function position() {
      if (!box || !anchor) return;
      const r = anchor.getBoundingClientRect();
      const left = Math.min(
        innerWidth - box.offsetWidth - 6,
        Math.max(6, r.left + (r.width - box.offsetWidth) / 2),
      );
      box.style.left = left + "px";
      box.style.top =
        (r.top >= box.offsetHeight + 8
          ? r.top - box.offsetHeight - 6
          : r.bottom + 6) + "px";
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    }
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    window.addEventListener("keydown", dismiss, true);
    return () => {
      box.hidePopover();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("keydown", dismiss, true);
    };
  }, [open, label]);
  return (
    <span
      ref={trigger}
      className="inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen(false)}
    >
      {cloneElement(children, { "aria-label": label })}
      <span
        ref={hint}
        popover="manual"
        aria-hidden="true"
        className="pointer-events-none fixed inset-auto m-0 rounded-md bg-navy px-2.5 py-1.5 text-xs font-semibold text-white shadow-md"
      >
        {label}
      </span>
    </span>
  );
}
