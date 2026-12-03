"use client";

import {
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "./Controls";
import { PageContainer } from "./PageContainer";

const line = "border-b-4 border-transparent";
const selected = "aria-selected:border-aqua aria-selected:text-navy";

const lists = {
  standard: "flex flex-wrap gap-x-5 border-b border-line",
  roomy: "mb-6 flex border-b border-line",
  directory: "flex gap-[clamp(1.2rem,3.5vw,3.25rem)]",
};

const triggers = {
  standard:
    line +
    " py-2 text-sm font-medium aria-selected:border-teal-600 aria-selected:font-bold",
  roomy:
    line +
    " " +
    selected +
    " min-h-14 min-w-0 scroll-mt-20 px-2 py-3 text-xs font-semibold text-slate-600 hover:text-navy sm:px-6 sm:text-base",
  directory:
    line +
    " " +
    selected +
    " px-[0.05rem] pt-[0.98rem] pb-[0.74rem] text-[clamp(0.91rem,1.4vw,1.02rem)] leading-[1.35] font-[550] text-[#496172] aria-selected:font-bold max-[500px]:pt-[0.8rem]",
};

type TabTarget = { triggerId: string; panelId: string };
type TabItem<Value extends string> = TabTarget & {
  value: Value;
  label: ReactNode;
};

export function Tabs<Value extends string>({
  label,
  items,
  value,
  onChange,
  variant = "standard",
  constrained = false,
}: {
  label: string;
  items: readonly TabItem<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  variant?: keyof typeof lists;
  constrained?: boolean;
}) {
  const buttons = useRef(new Map<Value, HTMLButtonElement>());

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowLeft":
        next = index === 0 ? last : index - 1;
        break;
      case "ArrowRight":
        next = index === last ? 0 : index + 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const item = items[next];
    buttons.current.get(item.value)?.focus();
    if (item.value !== value) onChange(item.value);
  }

  return (
    <PageContainer
      constrained={constrained}
      role="tablist"
      aria-label={label}
      className={lists[variant]}
    >
      {items.map((item, index) => (
        <Button
          key={item.value}
          ref={(node) => {
            if (node) buttons.current.set(item.value, node);
            else buttons.current.delete(item.value);
          }}
          id={item.triggerId}
          variant="custom"
          type="button"
          role="tab"
          aria-controls={item.panelId}
          aria-selected={item.value === value}
          tabIndex={item.value === value ? 0 : -1}
          className={triggers[variant]}
          onClick={() => onChange(item.value)}
          onKeyDown={(event) => move(event, index)}
        >
          {item.label}
        </Button>
      ))}
    </PageContainer>
  );
}

export function TabPanel({
  tab,
  constrained = false,
  tabIndex = 0,
  ...props
}: Omit<ComponentProps<"div">, "id" | "role" | "aria-labelledby"> & {
  tab: TabTarget;
  constrained?: boolean;
}) {
  return (
    <PageContainer
      {...props}
      constrained={constrained}
      id={tab.panelId}
      role="tabpanel"
      aria-labelledby={tab.triggerId}
      tabIndex={tabIndex}
    />
  );
}
