"use client";

import {
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "./Controls";
import { PageContainer } from "./PageContainer";
import { lists, triggers } from "./Tabs.styles";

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
